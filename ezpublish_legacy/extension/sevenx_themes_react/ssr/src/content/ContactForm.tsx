/**
 * The contact form (ng_contact_form): node/view/full/full_ng_contact_form.tpl with content/views/payload/ng_contact_form.tpl
 * and the collect templates of its fields (content/datatype/collect/*.tpl). It posts to the kernel's content/action
 * exactly as media's form does, and sends itself as media's embed form script does (FormEmbed, utilities/form/submit):
 * by fetch(), falling back to a normal post when the request shield asks for its browser check. Without JavaScript it
 * is a plain form post.
 */

import { useRef, useState, type FormEvent, type ReactElement } from 'react';
import { embedAnswer } from '../lib.js';
import type { ContactFormData, FormInput, FullData } from '../types.js';

/** content/datatype/collect/<datatype>.tpl of media: ezstring, ezemail, eztext. */
function CollectInput({ field }: { field: FormInput }): ReactElement {
  const id = `id_${field.identifier}`;
  if (field.datatype === 'eztext') {
    return (
      <textarea id={id} className="form-control box" name={`ContentObjectAttribute_data_text_${field.attributeId}`} cols={70} rows={field.rows ?? 0} defaultValue={field.value} />
    );
  }
  if (field.datatype === 'ezemail') {
    return (
      <input id={id} className="form-control box" type="email" size={70} name={`ContentObjectAttribute_data_text_${field.attributeId}`} defaultValue={field.value} required={field.required} autoComplete="email" />
    );
  }
  return <input id={id} className="form-control box" type="text" size={70} name={`ContentObjectAttribute_ezstring_data_text_${field.attributeId}`} defaultValue={field.value} required={field.required} />;
}

/** content/datatype/collect/ezboolean.tpl with the label of the payload template. */
function Consent({ consent }: { consent: { input: FormInput; labelHtml: string } }): ReactElement {
  const id = `ContentObjectAttribute_data_boolean_${consent.input.attributeId}`;
  return (
    <div className="form-group form-check">
      <input type="checkbox" id={id} className="form-check-input" name={id} value="1" defaultChecked={consent.input.checked} required={consent.input.required} />
      <label htmlFor={id} dangerouslySetInnerHTML={{ __html: consent.labelHtml }} />
    </div>
  );
}

/** FormEmbed's validation (utilities/form/validate.js): the first invalid field is marked and focused. */
function validate(form: HTMLFormElement): boolean {
  const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'));
  fields.forEach((f) => f.removeAttribute('aria-invalid'));
  const invalid = fields.find((f) => !f.checkValidity());
  if (invalid) {
    invalid.setAttribute('aria-invalid', 'true');
    invalid.focus();
    return false;
  }
  return true;
}

function PayloadForm({ form }: { form: ContactFormData }): ReactElement {
  return (
    <form name="contactform" method="post" action={form.action} role="form" className="embed-form js-form-embed">
      <div className="form-wrapper">
        {form.senders.map((field) => (
          <div key={field.identifier} className="form-group">
            <label htmlFor={`id_${field.identifier}`} className="form-label">
              {`${field.name}${field.required ? ' *' : ''}`}
            </label>
            <CollectInput field={field} />
          </div>
        ))}
        {form.honeypot && (
          <div className="form-group honeypot" hidden aria-hidden="true">
            <label htmlFor={`id_${form.honeypot.name}`}>{form.honeypot.label}</label>
            <input type="text" id={`id_${form.honeypot.name}`} name={`ContentObjectAttribute_ezstring_data_text_${form.honeypot.attributeId}`} defaultValue="" tabIndex={-1} autoComplete="off" />
          </div>
        )}
        {form.gdpr && <Consent consent={form.gdpr} />}
        {form.newsletter && <Consent consent={form.newsletter} />}
        <input type="hidden" name="ContentNodeID" value={form.nodeId} />
        <input type="hidden" name="ContentObjectID" value={form.objectId} />
        <input type="hidden" name="ViewMode" value="payload" />
        <input type="hidden" name="ActionCollectInformation" value="1" />
        {form.referer && <input type="hidden" name={`ContentObjectAttribute_ezstring_data_text_${form.referer.attributeId}`} id="id_referer" value={form.referer.value} />}
        <div className="buttonblock clearfix">
          <input className="btn btn-primary" type="submit" value="Send form" />
        </div>
      </div>
    </form>
  );
}

export function ContactForm({ full }: { full: FullData }): ReactElement {
  const form = full.form;
  const container = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);

  function settle(html: string): void {
    setAnswer(html);
    setLoading(false);
    container.current?.scrollIntoView({ behavior: 'smooth' });
  }

  function onSubmit(e: FormEvent<HTMLDivElement>): void {
    const target = e.target;
    if (!(target instanceof HTMLFormElement) || !target.classList.contains('js-form-embed')) return;
    e.preventDefault();
    if (loading || !validate(target)) return;
    setLoading(true);
    fetch(target.action, { method: 'POST', body: new FormData(target) })
      .then(async (response) => {
        const text = response.ok ? await response.text() : null;
        const kind = embedAnswer(response.status, response.headers.get('X-RS'), response.ok, text);
        if (kind === 'challenge') {
          // a script cannot pass the browser check: the normal post shows it, passes it and sends the form again;
          // HTMLFormElement.submit() fires no submit event
          setLoading(false);
          HTMLFormElement.prototype.submit.call(target);
          return;
        }
        if (kind === 'failed') throw new Error('Something went wrong');
        if (kind === 'page') {
          window.location.assign(response.url);
          return;
        }
        settle(text ?? '');
      })
      .catch((error: unknown) => {
        console.error(`Form type "embed" submit failed: ${String(error)}`);
        settle('<p>Something went wrong</p>');
      });
  }

  return (
    <div className="view-type view-type-full ng-contact-form">
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">{full.title}</h1>
          {form?.introText != null && (
            <div className="full-page-header-text">
              <div className="row">
                <div className="container container-narrow">
                  <p dangerouslySetInnerHTML={{ __html: form.introText }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
      <div className="full-form-content">
        {answer !== null ? (
          <div ref={container} className="container" dangerouslySetInnerHTML={{ __html: answer.trim() }} />
        ) : (
          <div ref={container} className={loading ? 'container loading' : 'container'} onSubmit={onSubmit}>
            {form?.bodyText != null && <div className="contact-form-body mb-5" dangerouslySetInnerHTML={{ __html: form.bodyText }} />}
            {form && <PayloadForm form={form} />}
          </div>
        )}
      </div>
    </div>
  );
}
