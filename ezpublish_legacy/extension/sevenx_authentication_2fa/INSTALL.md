# Installing and configuring sevenx_authentication_2fa

This document explains how to obtain OAuth credentials for each supported
provider and how to configure the extension.

## Extension activation

1. Activate the extension in `settings/override/site.ini.append.php`:

```ini
[ExtensionSettings]
ActiveExtensions[]=sevenx_authentication_2fa
```

2. Enable the login handler in `settings/override/site.ini.append.php`:

```ini
[UserSettings]
ExtensionDirectory[]=sevenx_authentication_2fa
LoginHandler[user2fa]=sevenxUser2fa
LoginHandler[]=standard
```

3. Regenerate autoloads and clear caches:

```bash
php bin/php/ezpgenerateautoloads.php
php bin/php/ezcache.php --clear-all --allow-root-user
```

4. Configure role policies.

Only one policy is needed: grant **`user2fa/setup`** to every role whose users
may manage their own second step (Member, Editor, Administrator ...).

The steps before signing in (`user2fa/verify`, `user2fa/oauth`,
`user2fa/callback`, and `user2fa/setup` while `Enforce2FA` asks for a first
setup) are reached by the anonymous user, who may not use an administration
siteaccess at all. The extension's `site.ini` therefore lists them in
`[RoleSettings] PolicyOmitList` and `[SiteAccessSettings] AnonymousAccessList`;
each view checks its own session state. Anonymous policies for `user2fa/*`,
which older versions asked for, are no longer needed.

5. Optional, recommended: a key that encrypts TOTP secrets where they are
   stored, in `settings/override/sevenxauthentication2fa.ini.append.php`:

```ini
[TOTPSettings]
# openssl rand -base64 48
SecretKey=<a long random value>
```

   Keep it out of version control. Changing or losing it makes every stored
   secret unreadable: those users set up their authenticator again.

6. Look at `[Security]` in `sevenxauthentication2fa.ini` (wrong codes per
   sign-in, how long a second step stays open, e-mail resends).

To try it on one siteaccess first, activate the extension as an access
extension of that siteaccess and set the `LoginHandler` lines there instead of
in `settings/override`. Note that `settings/override` outranks a siteaccess:
a `[MailSettings] Transport` or `LoginHandler` set there cannot be changed per
siteaccess.

## Two-factor authentication

TOTP and e-mail 2FA work without third-party credentials. Users can configure
them at `/user2fa/setup` once logged in.

To require it for the people who change the site (what the installers of new
sites write), in `settings/override/sevenxauthentication2fa.ini.append.php`:

```ini
[General]
Enforce2FA=enabled
DefaultMethod=totp
EnforcedGroups[]
EnforcedGroups[]=9b47a45624b023b1a76c73b74d704acf
EnforcedGroups[]=3c160cca19fb135f83bd02d911f04db2
GracePeriodDays=0
```

Steps for an existing site:

1. Have the administrators set up their second step first, at `/user2fa/setup`
   (and keep their recovery codes).
2. `php extension/sevenx_authentication_2fa/bin/php/sevenx2fauser.php --enforced`
   lists the accounts that would be asked at their next sign-in.
3. Accounts of automated checks: exempt them (`ExemptEmailDomains[]` or
   `ExemptGroups[]`), or give them an authenticator with
   `sevenx2fauser.php --login=<login> --enrol-totp --secret-file=<path>`.
4. Switch it on, clear the INI cache (`php bin/php/ezcache.php --clear-tag=ini`)
   and reload PHP.

Locked out (no phone, no recovery code): `sevenx2fauser.php --login=<login> --reset`
on the server. See README.md, "Recovery codes and a lost phone".

### REST, WebDAV, SOAP and the expservices login

On Exponential 6.0.15 and later the extension's `settings/site.ini.append.php`
registers `sevenxAuthentication2faSignIn` in `site.ini
[SignInSecondFactorSettings] Handlers[]`. By default it guards no path:
`[OtherSignInPaths] Guard[]` is empty, so REST (basic authentication, API
keys, OAuth), SOAP, WebDAV and the expservices login sign an enforced account
in with its password alone, exactly as before, and the setup page shows no
app passwords. Updating to this version changes nothing until a path is
listed.

To guard a path (one line each in
`settings/override/sevenxauthentication2fa.ini.append.php`, `[OtherSignInPaths]`:
`Guard[]=expservices`, `Guard[]=webdav`, `Guard[]=rest`, `Guard[]=soap`):

1. List the clients that sign in as an enforced account through that path
   (expservices scripts, WebDAV drives, REST or SOAP clients).
2. Give each REST, WebDAV or SOAP client an app password: the account owner
   opens `/user2fa/setup`, section "App passwords" (shown once a path is
   guarded), names it, ticks the path (only guarded paths are offered) and
   confirms with a current code; the client then uses it in place of the
   password. REST clients may use a personal API key or OAuth instead;
   expservices clients send the field `otp` with the authenticator code.
3. Accounts of automated checks that must keep a password-only sign-in are
   exempted (`ExemptEmailDomains[]`, `ExemptGroups[]`), as for the web login.
4. Clear the INI cache and reload PHP (PHP-FPM, and restart Exponential
   Velocity, whose workers keep the settings and classes they started with).

The settings are `[OtherSignInPaths]` and `[AppPasswords]` in
`sevenxauthentication2fa.ini` (see README.md, "Sign-ins outside the web login
form"). Removing a path from `Guard[]` restores the old behaviour there.

### E-mail OTP behaviour

The e-mail OTP body is rendered from:

```
extension/sevenx_authentication_2fa/design/standard/templates/mail/2fa_code.tpl
```

The default template includes:

- The verification code.
- A link to the login page.
- A resumable link `/user2fa/verify/code/<code>` that completes the login when
  clicked.
- The code expiration time.

To customise the e-mail, copy the file into your site design and edit it. The
available template variables are `{$code}`, `{$expires}`, `{$site_url}` and
`{$verify_url}`.

You can still override the body from INI with `EmailSettings.Body`. Supported
placeholders are `{code}`, `{expires}`, `{site_url}` and `{verify_url}`. If
`Body` is empty or commented out, the template is used.

Every sign-in sends a new code; codes sent before stop working. **Send a new
code** on the verify page works after `[Security] ResendInterval` seconds, at
most `MaxResends` times per sign-in. The resumable link works in the browser
where the password was entered only.

A pending second step is kept in the visitor's session only, with the e-mail
code as a salted hash. No Valkey/Redis server and no file storage is used.

## Social login (OAuth)

For every OAuth provider the extension needs a `ClientID` and `ClientSecret`
from the provider's developer console. The redirect/callback URI is always:

```text
https://<your-domain>/user2fa/callback/<provider>
```

For `alpha.se7enx.com` the callback URIs are:

- Google: `https://alpha.se7enx.com/user2fa/callback/google`
- Facebook / Meta: `https://alpha.se7enx.com/user2fa/callback/facebook`
- Instagram: `https://alpha.se7enx.com/user2fa/callback/instagram`
- X / Twitter: `https://alpha.se7enx.com/user2fa/callback/twitterx`
- ID.me: `https://alpha.se7enx.com/user2fa/callback/idme`

You can either edit `settings/override/sevenxauthentication2fa.ini.append.php`
manually or use the bundled CLI tool:

```bash
php extension/sevenx_authentication_2fa/bin/php/sevenx2faconfig.php \
    --provider=Google \
    --client-id=YOUR_CLIENT_ID \
    --client-secret=YOUR_CLIENT_SECRET \
    --allow-root-user
```

The tool is also registered in `bin/php/console`:

```bash
./bin/php/console ext:sevenx_authentication_2fa:sevenx2faconfig \
    --provider=Google \
    --client-id=YOUR_CLIENT_ID \
    --client-secret=YOUR_CLIENT_SECRET \
    --allow-root-user
```

To update a siteaccess-specific override instead of the global override:

```bash
php extension/sevenx_authentication_2fa/bin/php/sevenx2faconfig.php \
    --siteaccess=sevenx_site_user \
    --provider=Google \
    --client-id=YOUR_CLIENT_ID \
    --client-secret=YOUR_CLIENT_SECRET \
    --allow-root-user
```

For automated/non-interactive use, add `--no-prompt` and the script will use
built-in endpoint defaults for the supported providers. The client secret can
also be supplied via the environment variable `SEVENX_2FA_CLIENT_SECRET` to keep
it out of shell history.

Add the values to `settings/override/sevenxauthentication2fa.ini.append.php`:

```ini
[SocialLogin]
Enabled=enabled
AutoCreateUser=disabled

[Google]
Enabled=enabled
ClientID=your-client-id
ClientSecret=your-client-secret
```

ID.me uses PKCE by default and requires a community scope (for example
`military`, `student`, `teacher`, `responder`, `government`):

```bash
php extension/sevenx_authentication_2fa/bin/php/sevenx2faconfig.php \
    --provider=IDme \
    --client-id=YOUR_CLIENT_ID \
    --client-secret=YOUR_CLIENT_SECRET \
    --scope=military \
    --op=signin \
    --allow-root-user
```

### Google

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project.
3. Open **APIs & services > Credentials**.
4. Click **Create credentials > OAuth client ID**.
5. If this is the first OAuth client, configure the consent screen:
   - choose **External** or **Internal**, set an app name, support email and
     authorized domain.
6. For **Application type** select **Web application**.
7. Add the callback URI to **Authorized redirect URIs**:
   `https://alpha.se7enx.com/user2fa/callback/google`.
8. Click **Create**. Copy the **Client ID** and **Client Secret** into the
   `[Google]` block.

### Facebook / Meta

1. Go to the [Meta for Developers](https://developers.facebook.com/) portal.
2. Create a new app and select **None** or **Other** as the app type.
3. In the app dashboard, open **Settings > Basic** to find the **App ID** and
   **App Secret**.
4. Open **Products > Facebook Login > Settings**.
5. Add the callback URI to **Valid OAuth Redirect URIs**:
   `https://alpha.se7enx.com/user2fa/callback/facebook`.
6. Set **Strict Mode for redirect URIs** to **Yes** for security.
7. Copy the App ID and App Secret into the `[Facebook]` or `[Meta]` block.

Facebook and Meta use the same Graph API endpoints. You can use either the
`[Facebook]` or `[Meta]` block; choose the one that matches your business
registration.

### Instagram

Instagram consumer-login uses the Instagram Basic Display API, which is managed
through the Meta developer portal.

1. Go to the [Meta for Developers](https://developers.facebook.com/) portal and
   create an app.
2. Add the **Instagram Basic Display** product to the app.
3. Open **Instagram Basic Display > Basic Display** in the left menu.
4. Scroll to **Valid OAuth Redirect URIs** and add:
   `https://alpha.se7enx.com/user2fa/callback/instagram`.
5. Copy the **Instagram App ID** and **Instagram App Secret** into the
   `[Instagram]` block.
6. Add at least one test Instagram account under **User Token Generator** if the
   app is not in live mode.

### X (Twitter)

1. Go to the [X Developer Portal](https://developer.x.com/en/portal/dashboard).
2. Sign in and select **Projects & Apps > Create App**.
3. Choose **Web App, Automated App or Bot** (confidential client).
4. Fill in the app name and website.
5. Under **Authentication settings > OAuth 2.0** enable **Authorization code**.
6. Add the callback URI to **Callback URLs / Redirect URIs**:
   `https://alpha.se7enx.com/user2fa/callback/twitterx`.
7. Copy the **Client ID** and **Client Secret** into the `[TwitterX]` block.

X requires the email permission to be explicitly requested if you need the
user's email address. The extension's default `Scope` is `users.read tweet.read`;
add `users.read tweet.read offline.access` and request email access in the app
permissions if needed.

### ID.me

1. Register or sign in at the [ID.me Developer Portal](https://developers.id.me/).
2. Create a new application and fill in the partner details.
3. Add the callback URI to the **Redirect URIs** list:
   `https://alpha.se7enx.com/user2fa/callback/idme`.
4. Copy the **Client ID** and **Client Secret** into the `[Idme]` block.
5. Set the `Scope` to the ID.me community you want to verify, for example
   `military`, `student`, `teacher`, `responder`, `government`, `employee`,
   `hospital_employee`, `alumni`, `nurse`, `medical`, or one of the `_canada`
   variants. For OIDC flows you can add `openid` in addition to the community.
6. Set `Op` to `signin` or `signup` (default: `signin`).
7. Optionally set `EID` to an external identifier and `Nonce` for OIDC replay
   protection.
8. `UsePKCE` is `enabled` by default for ID.me and should not be disabled.

The bundled handler parses both the OAuth 2.0 `attributes.json` response and the
OIDC `/userinfo` JSON response. It extracts `uuid`/`sub` as the user id,
`email`, and the first/last name for account creation.

## Custom providers

The extension ships with a skeleton builder that generates a new OAuth handler
class and a matching `.ini` block.

```bash
php extension/sevenx_authentication_2fa/bin/php/sevenx2fabuild.php \
    --provider=MyProvider \
    --class=MyProvider \
    --client-id=YOUR_CLIENT_ID \
    --client-secret=YOUR_CLIENT_SECRET \
    --authorization-url=https://provider.example.com/oauth/authorize \
    --token-url=https://provider.example.com/oauth/token \
    --userinfo-url=https://provider.example.com/api/user \
    --scope=openid email profile
```

This creates `extension/sevenx_authentication_2fa/login_handler/ezmyprovideruser.php`
and prints the INI block to add to
`settings/override/sevenxauthentication2fa.ini.append.php`.

### Manual custom provider

1. Create a class that extends `eZOAuthUser`:

```php
class eZMyProviderUser extends eZOAuthUser
{
    protected $provider = 'myprovider';

    protected function normalizeUserInfo( $data )
    {
        return array(
            'id'    => $data['id'],
            'email' => $data['email'],
            'name'  => $data['name'],
        );
    }
}
```

2. Add a matching INI block:

```ini
[MyProvider]
Enabled=enabled
ClientID=your-client-id
ClientSecret=your-client-secret
Scope=openid email profile
AuthorizationURL=https://provider.example.com/oauth/authorize
TokenURL=https://provider.example.com/oauth/token
UserInfoURL=https://provider.example.com/api/user
```

3. Add the provider to `settings/override/sevenxauthentication2fa.ini.append.php`
   under `[SocialProviders]` if you want it to appear in the `SocialProviders`
   list used by templates.

## Auto-create users

To create local Exponential accounts automatically for first-time social logins,
enable it in the INI:

```ini
[SocialLogin]
AutoCreateUser=enabled
DefaultUserGroupNodeID=12
```

When disabled, users who do not already have an account with a matching email
see a page that says no account matches (with the way back to the login form) and an `oauth_user_not_found_no_autocreate`
entry will be written to `var/log/auth.log`.

## Cleanup

Pending second steps live in sessions and end with them. The cleanup script
deletes the files that versions up to 1.0.2 wrote to
`var/<site>/cache/sevenx_2fa_pending/` (they held codes and TOTP secrets in
plain text); run it once after upgrading.

Register `extension/sevenx_authentication_2fa/cronjobs/sevenx2facleanup.php` in
`cronjobs.ini` or run it manually:

```bash
php extension/sevenx_authentication_2fa/bin/php/sevenx2facleanup.php
```

Up to 1.0.22 the 2FA field also stored its whole value (the encrypted secret,
the recovery code hashes, the app passwords) as its sort key in
`ezcontentobject_attribute.sort_key_string`. From 1.0.23 the sort key is `1`
when the second step is on and empty otherwise. Rewrite the keys stored before
once after upgrading (it changes only rows that need it, so it can be run
again; `--dry-run` only counts them):

```bash
php extension/sevenx_authentication_2fa/bin/php/sevenx2fasortkeys.php --dry-run
php extension/sevenx_authentication_2fa/bin/php/sevenx2fasortkeys.php
```

## Security audit logging

All authentication events are logged to `var/log/auth.log` and to ezdebug. See
`README.md` or `classes/sevenxauthentication2fahelper.php` for the list of
action tags.
