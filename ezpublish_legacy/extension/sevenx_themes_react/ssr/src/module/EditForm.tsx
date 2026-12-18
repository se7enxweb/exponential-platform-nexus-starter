/**
 * content/edit/edit.tpl of media for a draft of the signed-in editor (editorial.drafts.form): the design's page
 * header with the object and its class, the language line, and the form. The form posts to the kernel's own
 * content/edit exactly as media's does (the same action, field names, buttons and the session's form token), so the
 * kernel stays the only write path: validation errors, workflows and every page after the POST are PHP's.
 * The inside of .form-wrapper is server-made markup (module/editform/markup.tsx); the browser keeps it as it is.
 */

import type { ReactElement } from 'react';
import { htmlAttr } from '../lib.js';
import type { EditFormPage } from '../types.js';

function htmlText(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function EditForm({ form }: { form: EditFormPage }): ReactElement {
  return (
    <>
      <header className="full-page-header acc-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">{`Edit <${form.objectName}> (${form.className})`}</h1>
          {form.classDescription !== '' && <p className="full-page-header-text">{form.classDescription}</p>}
        </div>
      </header>
      <div className="full-form-content acc-content">
        <div className="container">
          <form name="editform" id="editform" className="embed-form content-edit-form" encType="multipart/form-data" method="post" action={form.action}>
            {form.formToken !== null && <input type="hidden" name={form.formTokenField} value={form.formToken} />}
            <div className="content-edit-meta">
              {/* the flag as markup: React would preload an <img> it draws itself (a <link rel="preload"> media's head has not) */}
              <p dangerouslySetInnerHTML={{ __html: `Content in ${htmlText(form.languageName)}&nbsp;<img src="/share/icons/flags/${htmlAttr(form.language)}.gif" alt="${htmlAttr(form.language)}" />` }} />
            </div>
            <div className="form-wrapper" dangerouslySetInnerHTML={{ __html: form.wrapperHtml }} />
          </form>
        </div>
      </div>
    </>
  );
}
