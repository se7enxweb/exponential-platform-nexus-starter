/**
 * user/forgotpassword.tpl of media, as a visitor first sees it (no address sent yet). The form posts to the kernel
 * exactly as media's does; every answer after that (link sent, wrong key ...) is the PHP page.
 */

import type { ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { PageData } from '../types.js';

export function ForgotPassword({ page }: { page: PageData }): ReactElement {
  return (
    <>
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">Forgotten your password?</h1>
        </div>
      </header>
      <div className="full-form-content">
        <div className="container">
          <p className="text-center">Enter the email address you signed up with and we will send you a link to set a new password.</p>
          <form method="post" name="forgotpassword" action={aliasHref(page.prefix, 'user/forgotpassword')} className="embed-form">
            <div className="form-wrapper">
              <div className="form-group">
                <label htmlFor="forgotpassword-email" className="form-label required">Email address</label>
                <input id="forgotpassword-email" className="form-control" type="email" name="UserEmail" autoComplete="email" required />
              </div>
              <div className="buttonblock clearfix">
                <input className="btn btn-primary" type="submit" name="GenerateButton" value="Send me a link" />
              </div>
              <p>
                <a href={aliasHref(page.prefix, 'user/login')}>Remembered it? Sign in</a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
