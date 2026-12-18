/**
 * The inside of the edit form's .form-wrapper as media draws it (content/edit/edit.tpl, content/edit_attribute.tpl
 * and the edit template of each datatype), made on the server only: the content.ini AdditionalTemplates blocks come
 * as the kernel rendered them for the draft, so the whole inside is static markup (renderToStaticMarkup), and the
 * browser keeps it as the document has it. Datatypes: ezstring (media), eztext (standard), xrowmetadata (the
 * extension's template with its license block and picker).
 */

import type { ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ApiForm, ApiFormField } from './api.js';

const BASE = 'ContentObjectAttribute';

/** edit_attribute.tpl's label or legend words after the name. */
function Marks({ field }: { field: ApiFormField }): ReactElement {
  return (
    <>
      {field.required && <> <span className="required">(required)</span></>}
      {field.informationCollector && <> <span className="collector">(information collector)</span></>}
      {field.description !== '' && <> <span className="classattribute-description">{field.description}</span></>}
    </>
  );
}

function inputId(field: ApiFormField, suffix = ''): string {
  return `ezcoa-${field.classAttributeId}_${field.identifier}${suffix}`;
}

function classes(form: ApiForm, field: ApiFormField): string {
  return `ezcc-${form.classIdentifier} ezcca-${form.classIdentifier}_${field.identifier}`;
}

/** content/datatype/edit/ezstring.tpl of media */
function EzString({ form, field }: { form: ApiForm; field: ApiFormField }): ReactElement {
  return <input id={inputId(field)} className={`form-control box ${classes(form, field)}`} type="text" size={70} name={`${BASE}_ezstring_data_text_${field.id}`} defaultValue={field.dataText ?? ''} />;
}

/** content/datatype/edit/eztext.tpl of design/standard */
function EzText({ form, field }: { form: ApiForm; field: ApiFormField }): ReactElement {
  return <textarea id={inputId(field)} className={`box ${classes(form, field)}`} name={`${BASE}_data_text_${field.id}`} cols={70} rows={field.settings.dataInt1} defaultValue={field.dataText ?? ''} />;
}

interface LicenseEntry {
  id: string;
  name: string;
  url: string;
  termsCode: string;
  source: string;
  termsList: { key: string; label: string; value: string }[];
}
interface LicenseOption {
  id: string;
  label: string;
  groupCodes: string;
  termsCode: string;
  urlShort: string;
  retired: boolean;
  custom: boolean;
}
interface MetaState {
  title: string;
  description: string;
  keywords: string[];
  sitemapUse: string;
  change: string;
  priority: string;
  canonicalUrl: string;
  ogImageAlt: string;
  ogImageType: string;
  settings: { maxTitle: string; maxDescription: string; hideKeywords: boolean };
  ogImage: { allowed: boolean; ownId: number; source: string; shown: { name: string; alt: string; width: string; height: string; thumbnailUrl: string } | null };
  license: {
    allowed: boolean;
    selected: string;
    holder: string;
    year: string;
    customUrl: string;
    customTerms: string;
    info: LicenseEntry | null;
    inherited: LicenseEntry | null;
    effective: LicenseEntry | null;
    shown: LicenseEntry | null;
    hasRetired: boolean;
    currentYear: string;
    choices: { key: string; label: string; options: LicenseOption[] }[];
  } | null;
  scripts: { edit: string[]; licensePicker: string[] };
}

const CHANGES = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'];
const PRIORITIES = ['0.0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1.0'];
const GROUPS: [string, string][] = [['', 'All groups'], ['os', 'Open source'], ['fs', 'Free software'], ['cl', 'Copyleft'], ['pm', 'Permissive'], ['ct', 'Content (Creative Commons)'], ['pd', 'Public domain'], ['nf', 'Non-free']];

/** The template's non-standard maxsize attribute, written as it is. */
function maxsize(n: number): Record<string, string> {
  return { maxsize: String(n) };
}

function Scripts({ src }: { src: string[] }): ReactElement {
  return <>{src.map((s) => <script key={s} src={s}></script>)}</>;
}

/** The picture of the Open Graph image (chosen, or the class's). */
function OgPicture({ shown, byClass }: { shown: NonNullable<MetaState['ogImage']['shown']>; byClass: boolean }): ReactElement {
  return (
    <div className={`xrowmetadata-og-image-chosen${byClass ? ' xrowmetadata-og-image-class' : ''}`}>
      {shown.thumbnailUrl !== '' && <img src={shown.thumbnailUrl} alt={shown.alt} className="xrowmetadata-og-image-thumb" />}
      <span className="xrowmetadata-og-image-name">{shown.name}</span>
      {shown.width !== '' && shown.height !== '' && <span className="xrowmetadata-og-image-size">({shown.width} x {shown.height} px)</span>}
    </div>
  );
}

/** xrowmetadata's Open Graph image block */
function OgImage({ field, meta }: { field: ApiFormField; meta: MetaState }): ReactElement {
  const og = meta.ogImage;
  const own = og.allowed && og.ownId > 0 && og.shown && og.source === 'object' ? og.shown : null;
  return (
    <div className={`block xrowmetadata-og-image${og.allowed ? '' : ' xrowmetadata-og-image-by-class'}`} id={`xrowmetadata_og_image_${field.id}`}>
      <label>Open Graph image:</label>
      {!og.allowed ? (
        <>
          {og.shown ? <OgPicture shown={og.shown} byClass /> : <p className="xrowmetadata-og-image-none">The class sets no default image.</p>}
          <p className="xrowmetadata-og-image-note">Set by the class</p>
          {og.ownId > 0 && <p className="xrowmetadata-og-image-unused">An image chosen earlier for this object is kept, but not shared while the class sets the image.</p>}
        </>
      ) : (
        <>
          {own ? (
            <>
              <OgPicture shown={own} byClass={false} />
              <p className="xrowmetadata-og-image-note">This image is shared as the page image (og:image, twitter:image) instead of the default of the class.</p>
            </>
          ) : og.ownId > 0 ? (
            <p className="xrowmetadata-og-image-missing">The chosen image is no longer available (deleted, in the trash or unpublished). The default of the class is shared instead.</p>
          ) : (
            <p className="xrowmetadata-og-image-none">
              No image chosen for this object.
              {og.shown && og.source === 'class' && ` The default of the class is shared: ${og.shown.name}.`}
            </p>
          )}
          <input className="button xrowmetadata-og-image-choose" type="submit" name={`CustomActionButton[${field.id}_browse_object]`} value="Choose image" title="Choose an image object as the Open Graph image of this object" />
          {og.ownId > 0 && <input className="button xrowmetadata-og-image-remove" type="submit" name={`CustomActionButton[${field.id}_remove_object]`} value="Remove image" />}
        </>
      )}
    </div>
  );
}

function termWord(key: string, value: string): string {
  if (value === 'unknown') return 'not stated';
  if (key === 'commercial' || key === 'derivatives') return value === 'yes' ? 'allowed' : 'not allowed';
  return value === 'yes' ? 'required' : 'not required';
}

/** xrowmetadata/license_picker.tpl */
function LicensePicker({ id, name, license, customTarget }: { id: string; name: string; license: NonNullable<MetaState['license']>; customTarget: string }): ReactElement {
  const { inherited, selected, info, shown } = license;
  return (
    <div className="xrowmetadata-license-picker" id={id} data-custom-target={customTarget} data-count="%shown of %total licenses shown" data-terms-of="Terms of %name:" data-allowed="allowed" data-not-allowed="not allowed" data-required="required" data-not-required="not required" data-not-stated="not stated" data-read-terms="Read the license" data-term-labels="Commercial use|Derivatives|Share-alike|Attribution">
      <p className="xrowmetadata-license-inherited">
        {inherited
          ? inherited.source === 'class' ? `Inherited from class: ${inherited.name}` : `Inherited from installation: ${inherited.name}`
          : 'No license is inherited: without a choice here the page states no license.'}
      </p>
      <div className="xrowmetadata-license-filter">
        <span className="xrowmetadata-license-filter-item xrowmetadata-license-filter-search">
          <label htmlFor={`${id}-search`}>Search licenses:</label>
          <input type="search" id={`${id}-search`} className="box xrowmetadata-license-search" autoComplete="off" placeholder="Name or SPDX id, e.g. CC BY 4.0 or GPL-3.0" />
        </span>
        <span className="xrowmetadata-license-filter-item">
          <label htmlFor={`${id}-group`}>Group:</label>
          <select id={`${id}-group`} className="xrowmetadata-license-group">
            {GROUPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </span>
        {license.hasRetired && (
          <span className="xrowmetadata-license-filter-item">
            <label><input type="checkbox" className="xrowmetadata-license-retired" /> Show retired licenses</label>
          </span>
        )}
        <span className="xrowmetadata-license-count" aria-live="polite"></span>
      </div>
      <label className="xrowmetadata-license-select-label" htmlFor={`${id}-select`}>License:</label>
      <select name={name} id={`${id}-select`} size={10} className="xrowmetadata-license-select" defaultValue={selected}>
        <option value="" className="xrowmetadata-license-inherit" {...(inherited ? { 'data-t': inherited.termsCode, 'data-u': inherited.url, 'data-n': inherited.name } : {})}>
          {inherited ? `Use inherited: ${inherited.name}` : 'Use inherited: none'}
        </option>
        {selected !== '' && !info && <option value={selected} data-k="1">{`${selected} (not in the license catalogue)`}</option>}
        {license.choices.map((g) => (
          <optgroup key={g.key} label={g.label}>
            {g.options.map((o) => (
              <option key={o.id} value={o.id} data-g={o.groupCodes} data-t={o.termsCode} {...(o.urlShort !== '' ? { 'data-u': o.urlShort } : {})} {...(o.retired ? { 'data-r': '1' } : {})} {...(o.custom ? { 'data-c': '1' } : {})}>
                {o.retired ? `${o.label} - retired` : o.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <div className="xrowmetadata-license-summary">
        {shown && (
          <>
            <span className="xrowmetadata-license-summary-name">{`Terms of ${shown.name}:`}</span>
            <ul className="xrowmetadata-license-terms">
              {shown.termsList.map((t) => <li key={t.key}>{`${t.label}: ${termWord(t.key, t.value)}`}</li>)}
            </ul>
            {shown.url !== '' && <a className="xrowmetadata-license-url" href={shown.url} target="_blank" rel="noopener noreferrer license">Read the license</a>}
          </>
        )}
      </div>
    </div>
  );
}

/** xrowmetadata/license_edit.tpl (the edit form of the public site: no Bootstrap classes) */
function License({ field, license, scripts }: { field: ApiFormField; license: NonNullable<MetaState['license']>; scripts: string[] }): ReactElement {
  const name = `${BASE}_xrowmetadata_data_array_${field.id}`;
  const id = `xrowmetadata_license_${field.id}`;
  const effective = license.effective;
  return (
    <div className={`block xrowmetadata-license${license.allowed ? '' : ' xrowmetadata-license-by-class'}`} id={id}>
      <fieldset>
        <legend>License</legend>
        {!license.allowed ? (
          <>
            {effective ? (
              <>
                <p className="xrowmetadata-license-chosen">
                  <strong>{effective.name}</strong> ({effective.id})
                  {effective.url !== '' && <> <a href={effective.url} target="_blank" rel="noopener noreferrer license">Read the license</a></>}
                </p>
                <p className="xrowmetadata-license-note">{effective.source === 'class' ? 'Set by the class' : `Inherited from installation: ${effective.name}`}</p>
              </>
            ) : (
              <p className="xrowmetadata-license-none">The class sets no license, and the installation has no default license.</p>
            )}
            {license.selected !== '' && <p className="xrowmetadata-license-unused">A license chosen earlier for this object is kept, but not stated while the class sets the license.</p>}
          </>
        ) : (
          <>
            <LicensePicker id={`${id}_picker`} name={`${name}[license]`} license={license} customTarget={`${id}_custom`} />
            <Scripts src={scripts} />
            <div className="xrowmetadata-license-custom" id={`${id}_custom`}>
              <div className="element">
                <label htmlFor={`${id}_custom_url`}>Address of the license terms:</label>
                <input id={`${id}_custom_url`} className="box" type="url" name={`${name}[license_custom_url]`} size={70} defaultValue={license.customUrl} placeholder="https://" />
              </div>
              <div className="element">
                <label htmlFor={`${id}_custom_terms`}>License terms:</label>
                <textarea id={`${id}_custom_terms`} className="box" name={`${name}[license_custom_terms]`} rows={4} cols={70} defaultValue={license.customTerms} />
              </div>
              <p className="">A custom license needs the address of its terms or the text of its terms.</p>
            </div>
          </>
        )}
        {license.allowed && (
          <div className="xrowmetadata-license-holder">
            <div className="element">
              <label htmlFor={`${id}_holder`}>Copyright holder:</label>
              <input id={`${id}_holder`} className="box" type="text" name={`${name}[license_holder]`} size={50} defaultValue={license.holder} />
            </div>
            <div className="element">
              <label htmlFor={`${id}_year`}>Year:</label>
              <input id={`${id}_year`} className="box" type="text" inputMode="numeric" name={`${name}[license_year]`} size={12} maxLength={11} defaultValue={license.year} placeholder={license.currentYear} />
            </div>
          </div>
        )}
      </fieldset>
    </div>
  );
}

/** content/datatype/edit/xrowmetadata.tpl of the xrowmetadata extension */
function XrowMetadata({ form, field }: { form: ApiForm; field: ApiFormField }): ReactElement {
  const meta = field.state as unknown as MetaState;
  const name = (key: string) => `${BASE}_xrowmetadata_data_array_${field.id}[${key}]`;
  const cls = classes(form, field);
  const keywords = (
    <>
      <label>Keywords:</label>
      <input id={inputId(field, '_keywords')} className={`box ${cls}`} type="text" name={name('keywords')} size={100} {...maxsize(1055)} defaultValue={meta.keywords.join(', ')} />
    </>
  );
  const defaults = meta.sitemapUse === '1' && meta.change === 'daily' && meta.priority === '';
  // the template's sitemap selects all carry the id of the keywords input
  const selectId = inputId(field, '_keywords');
  return (
    <>
      <Scripts src={meta.scripts.edit} />
      <div className="block">
        <label>Title:</label>
        <input data-maxlength={meta.settings.maxTitle} id={inputId(field, '_title')} className={`box ${cls}`} type="text" name={name('title')} size={100} {...maxsize(255)} defaultValue={meta.title} />
      </div>
      <div className="block">
        <label>Description:</label>
        <input data-maxlength={meta.settings.maxDescription} id={inputId(field, '_description')} className={`box ${cls}`} type="text" name={name('description')} size={100} {...maxsize(255)} defaultValue={meta.description} />
      </div>
      {!meta.settings.hideKeywords && <div className="block">{keywords}</div>}
      <OgImage field={field} meta={meta} />
      {meta.license && <License field={field} license={meta.license} scripts={meta.scripts.licensePicker} />}
      <div className="block">
        <div className="element">
          <label><input id="more_checkbox" type="checkbox" defaultChecked={!defaults} /> More options</label>
        </div>
        <div id="options_div" {...(defaults ? { className: 'hide' } : {})}>
          <div className="element">
            <label>Use in sitemap:</label>
            <select id={selectId} className={cls} name={name('sitemap_use')} size={1} defaultValue={meta.sitemapUse === '1' ? '1' : '0'}>
              <option value="0">no</option>
              <option value="1">yes</option>
            </select>
          </div>
          <div className="element">
            <label>Change frequence:</label>
            <select id={selectId} className={cls} name={name('change')} size={1} defaultValue={CHANGES.includes(meta.change) ? meta.change : undefined}>
              {CHANGES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="element">
            <label>Priority:</label>
            <select id={selectId} className={cls} name={name('priority')} size={1} defaultValue={meta.priority === '' || PRIORITIES.includes(meta.priority) ? meta.priority : undefined}>
              <option value="">automatic</option>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          {meta.settings.hideKeywords && <div className="element">{keywords}</div>}
          <div className="element">
            <label>Canonical Link (starts with protocol https):</label>
            <input id={selectId} className={`box ${cls}`} type="url" name={name('canonical_url')} size={100} {...maxsize(1055)} defaultValue={meta.canonicalUrl} />
          </div>
          <div className="element">
            <label>Open Graph image alt:</label>
            <input className="box" type="text" name={name('og_image_alt')} size={100} defaultValue={meta.ogImageAlt} />
          </div>
          <div className="element">
            <label>Open Graph image type:</label>
            <input className="box" type="text" name={name('og_image_type')} size={100} defaultValue={meta.ogImageType} />
          </div>
        </div>
      </div>
    </>
  );
}

function FieldInput({ form, field }: { form: ApiForm; field: ApiFormField }): ReactElement | null {
  if (field.datatype === 'ezstring') return <EzString form={form} field={field} />;
  if (field.datatype === 'eztext') return <EzText form={form} field={field} />;
  if (field.datatype === 'xrowmetadata') return <XrowMetadata form={form} field={field} />;
  return null;
}

/** content/edit_attribute.tpl of media: one form group per field */
function Field({ form, field }: { form: ApiForm; field: ApiFormField }): ReactElement {
  const id = <input type="hidden" name={`${BASE}_id[]`} value={field.id} />;
  return (
    <div className={`form-group content-edit-attribute ezcca-edit-datatype-${field.datatype} ezcca-edit-${field.identifier}`}>
      {field.groupedInput ? (
        <fieldset>
          <legend>{field.name}<Marks field={field} /></legend>
          <FieldInput form={form} field={field} />
          {id}
        </fieldset>
      ) : (
        <>
          <label className="form-label" htmlFor={inputId(field)}>{field.name}<Marks field={field} /></label>
          <FieldInput form={form} field={field} />
          {id}
        </>
      )}
    </div>
  );
}

/** The fields grouped by category, in the order of their first field: the default category plain, any other in a fieldset. */
function Fields({ form }: { form: ApiForm }): ReactElement {
  const groups: { category: string; fields: ApiFormField[] }[] = [];
  for (const f of form.fields) {
    const category = f.category === '' ? form.categories.default : f.category;
    const group = groups.find((g) => g.category === category);
    if (group) group.fields.push(f);
    else groups.push({ category, fields: [f] });
  }
  const label = (c: string) => form.categories.names.find((n) => n.identifier === c)?.name ?? c;
  return (
    <>
      {groups.map((g): ReactNode => {
        const fields = g.fields.map((f) => <Field key={f.id} form={form} field={f} />);
        return g.category === form.categories.default ? (
          <FragmentKey key={g.category}>{fields}</FragmentKey>
        ) : (
          <fieldset key={g.category} className="content-edit-group">
            <legend>{label(g.category)}</legend>
            {fields}
          </fieldset>
        );
      })}
    </>
  );
}

function FragmentKey({ children }: { children: ReactNode }): ReactElement {
  return <>{children}</>;
}

/** edit.tpl's buttons; the two addresses are the session's LastAccessesURI. */
function Buttons({ redirect }: { redirect: string }): ReactElement {
  return (
    <div className="buttonblock content-edit-buttons">
      <input className="btn btn-primary" type="submit" name="PublishButton" value="Send for publishing" title="Publish the contents of the draft that is being edited. The draft will become the published version of the object." />
      <input className="btn btn-secondary" type="submit" name="StoreButton" value="Store draft" title="Store the contents of the draft that is being edited and continue editing. Use this button to periodically save your work while editing." />
      <input className="btn btn-secondary" type="submit" name="StoreExitButton" value="Store draft and exit" title="Store the draft that is being edited and exit from edit mode. Use when you need to exit your work and return later to continue." />
      <input className="btn btn-outline btn-discard" type="submit" name="DiscardButton" value="Discard draft" title="Discard the draft that is being edited. This will also remove the translations that belong to the draft (if any)." />
      <input type="hidden" name="DiscardConfirm" value="0" />
      <input type="hidden" name="RedirectIfDiscarded" value={redirect} />
      <input type="hidden" name="RedirectURIAfterPublish" value={redirect} />
    </div>
  );
}

/** The inside of .form-wrapper: the additional templates' blocks as the kernel rendered them, the fields, the buttons. */
export function editFormWrapperHtml(form: ApiForm): string {
  const blocks = (form.page?.blocks ?? []).map((b) => b.html).join('\n');
  return `${blocks}\n${renderToStaticMarkup(
    <>
      <Fields form={form} />
      <Buttons redirect={form.redirectAfter} />
    </>,
  )}`;
}
