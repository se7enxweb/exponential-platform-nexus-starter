/**
 * user/register.tpl of media as a visitor first sees it, with the draft account of the visitor's session
 * (accountForms.register): the hidden attribute ids, first and last name (content/datatype/edit/ezstring.tpl of
 * media), the account fields (content/datatype/edit/ezuser.tpl of media), the optional e-mail
 * (mailpreferences/parts/signup.tpl of media), the cookie note and the buttons. The form posts to the kernel's
 * user/register, which finds its own draft in the session; every answer after that is the PHP page.
 */

import type { ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { PageData, RegisterForm } from '../types.js';

/** The attributes register.tpl draws, in the draft's own order. */
const DRAWN = ['first_name', 'last_name', 'user_account'];

/** register.tpl's label when the class attribute has no name. */
function fallbackLabel(identifier: string): string {
  if (identifier === 'first_name') return 'First name';
  if (identifier === 'last_name') return 'Last name';
  return identifier;
}

/** The ezuser edit template of media for an account being made (no stored login, no values). */
function UserAccountFields({ id, base, requireConfirmEmail }: { id: number; base: string; requireConfirmEmail: boolean }): ReactElement {
  return (
    <div className="user-account-fields">
      <div className="form-group">
        <label htmlFor={`${base}_login`} className="form-label">Username:</label>
        <input id={`${base}_login`} className="form-control" type="text" name={`ContentObjectAttribute_data_user_login_${id}`} size={16} defaultValue="" />
      </div>
      <div className="form-group">
        <label htmlFor={`${base}_password`} className="form-label">Password:</label>
        <input id={`${base}_password`} className="form-control" type="password" name={`ContentObjectAttribute_data_user_password_${id}`} size={16} defaultValue="" />
      </div>
      <div className="form-group">
        <label htmlFor={`${base}_password_confirm`} className="form-label">Confirm password:</label>
        <input id={`${base}_password_confirm`} className="form-control" type="password" name={`ContentObjectAttribute_data_user_password_confirm_${id}`} size={16} defaultValue="" />
      </div>
      <div className="form-group">
        <label htmlFor={`${base}_email`} className="form-label">Email:</label>
        <input id={`${base}_email`} className="form-control" type="text" name={`ContentObjectAttribute_data_user_email_${id}`} size={28} defaultValue="" />
      </div>
      {requireConfirmEmail && (
        <div className="form-group">
          <label htmlFor={`${base}_email_confirm`} className="form-label">Confirm email:</label>
          <input id={`${base}_email_confirm`} className="form-control" type="text" name={`ContentObjectAttribute_data_user_email_confirm_${id}`} size={28} defaultValue="" />
        </div>
      )}
    </div>
  );
}

export function Register({ page, form }: { page: PageData; form: RegisterForm }): ReactElement {
  const attributes = form.attributes.filter((a) => DRAWN.includes(a.identifier));
  return (
    <>
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">Register user</h1>
        </div>
      </header>
      <div className="full-form-content">
        <div className="container">
          {form.errorMessage && (
            <div className="alert alert-danger">
              <h2>{form.errorMessage}</h2>
            </div>
          )}
          {attributes.length > 0 ? (
            <form encType="multipart/form-data" action={aliasHref(page.prefix, 'user/register')} method="post" name="Register" className="embed-form" data-exp-disable-on-submit="PublishButton CancelButton">
              <div className="form-wrapper">
                {attributes.map((a) => {
                  const base = `ezcoa-${a.classAttributeId}_${a.identifier}`;
                  return [
                    <input key={`id-${a.id}`} type="hidden" name="ContentObjectAttribute_id[]" value={a.id} />,
                    a.identifier === 'user_account' ? (
                      <div key={`f-${a.id}`} className="form-group">
                        <UserAccountFields id={a.id} base={base} requireConfirmEmail={form.requireConfirmEmail} />
                      </div>
                    ) : (
                      <div key={`f-${a.id}`} className="form-group">
                        <label htmlFor={base} className="form-label">{a.name !== '' ? a.name : fallbackLabel(a.identifier)}</label>
                        <input id={base} className={`form-control box ezcc-${a.classIdentifier} ezcca-${a.classIdentifier}_${a.identifier}`} type="text" size={70} name={`ContentObjectAttribute_ezstring_data_text_${a.id}`} defaultValue="" />
                      </div>
                    ),
                  ];
                })}
                {form.mailCategories.length > 0 && (
                  <fieldset className="mp-signup form-group">
                    <legend>E-mail from us (optional)</legend>
                    <p className="mp-signup-intro">Tick what you want to receive. You can change it at any time on your e-mail preference page, and every one of these e-mails has an unsubscribe link.</p>
                    {form.mailCategories.map((c) => (
                      <div key={c.identifier} className="form-check">
                        <input className="form-check-input" type="checkbox" id={`mp-signup-${c.identifier}`} name="MailPreferenceCategory[]" value={c.identifier} />
                        <label className="form-check-label" htmlFor={`mp-signup-${c.identifier}`}>
                          <b>{c.name}</b>
                          {c.description !== '' && ` \u2013 ${c.description}`}
                          {c.doubleOptIn && <> <span className="mp-signup-note">(we send you a link to confirm it first)</span></>}
                        </label>
                      </div>
                    ))}
                    <input type="hidden" name="MailPreferenceSignupShown" value="1" />
                  </fieldset>
                )}
                <div className="form-group">
                  <p className="text-muted">Please note that your browser must use and support cookies to register a new user.</p>
                </div>
                <div className="buttonblock clearfix">
                  <input className="btn btn-primary" type="submit" id="PublishButton" name="PublishButton" disabled={form.errorMessage !== null} value="Register" />
                  <input className="btn btn-secondary" type="submit" id="CancelButton" name="CancelButton" value="Discard" />
                </div>
              </div>
            </form>
          ) : (
            <>
              <div className="alert alert-danger">
                <h2>Unable to register new user</h2>
              </div>
              <div className="buttonblock">
                <form method="post" action={aliasHref(page.prefix, '')}>
                  <input className="btn btn-secondary" type="submit" value="Back" />
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
