/**
 * user/edit.tpl of media: the profile of the signed-in user, with the e-mail preferences box
 * (mailpreferences/parts/account_link.tpl, signed in), the account facts, the form of the view (its action, button
 * names and the session's form token, as ezformtoken writes it), and the links to the user's own pages, each shown
 * on the checks of the template (accountForms.profile, read with the visitor's own session).
 */

import type { ReactElement } from 'react';
import { aliasHref } from '../lib.js';
import type { PageData, ProfileData } from '../types.js';

export function Profile({ page, profile }: { page: PageData; profile: ProfileData }): ReactElement {
  const p = page.prefix;
  const l = profile.links;
  const token = page.account?.formToken ?? null;
  const twoFactorState = l.twoFactorActive ? (l.twoFactorMethod === 'totp' ? 'Authenticator app' : 'E-mail codes') : 'Off';
  return (
    <>
      <header className="full-page-header acc-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">User profile</h1>
        </div>
      </header>
      <div className="full-form-content acc-content">
        <div className="container acc">
          <div className="mp-account-link">
            <p>
              <b>E-mail preferences:</b> Choose which e-mail you get from us, download your e-mail data, or stop all optional e-mail.
            </p>
            <a className="btn btn-secondary" href={aliasHref(p, 'mailpreferences/settings')}>Open my e-mail preferences</a>
          </div>
          <form action={aliasHref(p, `user/edit/${profile.id}`)} method="post" name="Edit">
            {token && <input type="hidden" name={page.account?.formTokenField ?? 'ezxform_token'} value={token} />}
            <div className="acc-card">
              <dl className="acc-facts">
                <dt>Username</dt>
                <dd>{profile.login}</dd>
                <dt>Email</dt>
                <dd>{profile.email}</dd>
                <dt>Name</dt>
                <dd>{profile.name}</dd>
              </dl>
              <div className="acc-actions">
                <input className="btn btn-primary" type="submit" name="EditButton" value="Edit profile" />
                <input className="btn btn-secondary" type="submit" name="ChangePasswordButton" value="Change password" />
                <input className="btn btn-outline" type="submit" name="CancelButton" value="Cancel" />
                <a className="btn btn-outline" href={aliasHref(p, 'user/logout')}>Logout</a>
              </div>
            </div>
            {profile.redirectIfDiscarded && <input type="hidden" name="RedirectIfDiscarded" value={profile.redirectIfDiscarded} />}
          </form>
          <ul className="acc-links">
            <li><a href={aliasHref(p, 'mailpreferences/settings')}>Open my e-mail preferences</a></li>
            {(l.apiKeysCanCreate || l.apiKeysTotal > 0) && (
              <li>
                <a href={aliasHref(p, 'apikey/list')}>API access</a>
                {l.apiKeysActive > 0 && <> <span className="acc-count">{l.apiKeysActive}</span></>}
              </li>
            )}
            {l.twoFactorSetup && l.twoFactorPresent && (
              <li>
                <link rel="stylesheet" type="text/css" href="/extension/sevenx_authentication_2fa/design/standard/stylesheets/sevenx_authentication_2fa.css" />
                <a href={aliasHref(p, 'user2fa/setup')}>Two-step sign-in</a> <span className={l.twoFactorActive ? 'acc-count' : 'acc-count exp-2fa-account-off'}>{twoFactorState}</span>
              </li>
            )}
            {l.passkeys && <li><a href={aliasHref(p, 'user/passkeys')}>Passkeys</a></li>}
            {l.sessions && <li><a href={aliasHref(p, 'user/sessions')}>Your devices</a></li>}
            {l.security && <li><a href={aliasHref(p, 'user/security')}>Security activity</a></li>}
            {l.bookmarks && <li><a href={aliasHref(p, 'content/bookmark')}>My bookmarks</a></li>}
            {l.drafts && <li><a href={aliasHref(p, 'content/draft')}>My drafts</a></li>}
            {l.orders && <li><a href={aliasHref(p, `shop/customerorderview/${profile.id}/${profile.email}`)}>My orders</a></li>}
            {l.pendingList && <li><a href={aliasHref(p, 'content/pendinglist')}>My pending items</a></li>}
            {l.notifications && <li><a href={aliasHref(p, 'notification/settings')}>My notification settings</a></li>}
            {l.shop && (
              <>
                <li>
                  <a href={aliasHref(p, `shop/${page.basketViewName}`)}>Shopping basket</a>
                  {l.basketCount > 0 && <> <span className="acc-count">{l.basketCount}</span></>}
                </li>
                <li><a href={aliasHref(p, 'shop/wishlist')}>My wish list</a></li>
              </>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}
