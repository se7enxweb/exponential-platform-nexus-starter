/**
 * user/login.tpl of media, as a visitor who is not signed in first sees it: the sign-in form, "Sign Up" when the
 * visitor may register, the forgotten-password link, and "Sign in with a passkey" (design:user/parts/passkey_login.tpl)
 * with the options of a challenge issued into the visitor's own session (accountForms.login, session end point).
 * Both forms post to the kernel exactly as media's do; every answer after that (a wrong password, the second sign-in
 * step, the redirect) is the kernel's.
 */

import type { ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { LoginForm, PageData } from '../types.js';

const PASSKEY_JS = '/design/standard/javascript/exp_passkey.js';

export function Login({ page, form }: { page: PageData; form: LoginForm }): ReactElement {
  const p = page.prefix;
  return (
    <>
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">Login</h1>
        </div>
      </header>
      <div className="full-form-content">
        <div className="container">
          <form name="loginform" method="post" action={aliasHref(p, 'user/login')} role="form" className="embed-form">
            <div className="form-wrapper">
              <div className="form-group">
                <label htmlFor="id1" className="form-label required">Username</label>
                <input className="form-control" type="text" size={10} name="Login" id="id1" defaultValue="" tabIndex={1} />
              </div>
              <div className="form-group">
                <label htmlFor="id2" className="form-label required">Password</label>
                <input className="form-control" type="password" size={10} name="Password" id="id2" defaultValue="" tabIndex={1} />
              </div>
              {form.rememberMe && (
                <div className="form-group">
                  <input type="checkbox" tabIndex={1} name="Cookie" id="id3" defaultChecked />{' '}
                  <label htmlFor="id3" className="d-inline">Remember me</label>
                </div>
              )}
              <div className="buttonblock clearfix">
                <input className="btn btn-primary" type="submit" name="LoginButton" value="Login" tabIndex={1} />
                {form.canRegister && <input className="btn btn-secondary" type="submit" name="RegisterButton" value="Sign Up" tabIndex={1} />}
              </div>
              <p className="text-center note mt-5">
                <a href={aliasHref(p, 'user/forgotpassword')}>Forgot your password?</a>
              </p>
              <input type="hidden" name="RedirectURI" value="" />
            </div>
          </form>
          {form.passkeyOptions && (
            <>
              <form
                method="post"
                action={aliasHref(p, 'user/login')}
                className="exp-passkey-login"
                data-exp-passkey="login"
                data-exp-passkey-options={form.passkeyOptions}
                data-msg-working="Follow the steps of your browser or device."
                data-msg-cancelled="The passkey dialog was closed. You can sign in with your password instead."
                data-msg-failed="The passkey could not be used. Please try again, or sign in with your password."
              >
                <input type="hidden" name="RedirectURI" value="" />
                <button className="button" type="button" data-exp-passkey-start="1" data-exp-passkey-only="1" hidden>
                  Sign in with a passkey
                </button>
                <p data-exp-passkey-status="1" role="status" aria-live="polite" hidden></p>
              </form>
              <script src={PASSKEY_JS} defer></script>
            </>
          )}
        </div>
      </div>
    </>
  );
}
