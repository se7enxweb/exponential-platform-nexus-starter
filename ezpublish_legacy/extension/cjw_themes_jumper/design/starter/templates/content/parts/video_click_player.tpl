{* A Vimeo or Dailymotion video that loads nothing from the service until the visitor asks for it.

   Params: vc_service  'vimeo' or 'dailymotion'
           vc_id       the video identifier
           vc_title    the video's title (optional)
           vc_poster   the URL of the video's own poster (optional, '' for none)

   Drawn: the poster, else a local copy of the service's thumbnail (video_thumbnail, fetched once by the server),
   else the design's video poster, with the play button and the title of the YouTube player
   (exp-youtube-consent.css). exp-video-click.js turns the link into a button that swaps in the service's player
   (autoplay, focus moved to it). Without JavaScript it stays a link to the video on the service's site. *}
{def $vcp_service = cond( $vc_service|eq( 'dailymotion' ), 'dailymotion', 'vimeo' )
     $vcp_id = $vc_id|trim
     $vcp_title = first_set( $vc_title, '' )
     $vcp_preview = first_set( $vc_poster, '' )}
{if $vcp_id|ne( '' )}
{if $vcp_preview|eq( '' )}
    {def $vcp_thumb = video_thumbnail( $vcp_service, $vcp_id )}
    {set $vcp_preview = cond( $vcp_thumb|ne( '' ), $vcp_thumb|ezroot( 'no' ), 'images/video_poster.png'|ezdesign( 'no' ) )}
    {undef $vcp_thumb}
{/if}
{ezcss_require( 'exp-youtube-consent.css' )}
{ezscript_require( 'exp-video-click.js' )}
{def $vcp_href = cond( $vcp_service|eq( 'vimeo' ), concat( 'https://vimeo.com/', $vcp_id ), concat( 'https://www.dailymotion.com/video/', $vcp_id ) )
     $vcp_embed = cond( $vcp_service|eq( 'vimeo' ), concat( 'https://player.vimeo.com/video/', $vcp_id, '?autoplay=1&dnt=1' ), concat( 'https://www.dailymotion.com/embed/video/', $vcp_id, '?autoplay=1' ) )
     $vcp_label = cond( $vcp_title|ne( '' ), 'Play video: %title'|i18n( 'design/starter/media', '', hash( '%title', $vcp_title ) ), 'Play video'|i18n( 'design/starter/media' ) )}
<div class="video-{$vcp_service} exp-yt js-exp-video" data-exp-video-service="{$vcp_service}" data-exp-video-id="{$vcp_id|wash}"
     data-exp-video-src="{$vcp_embed|wash}" data-exp-video-title="{$vcp_title|wash}">
    <div class="exp-yt-frame ratio ratio-16x9">
        <a class="exp-yt-poster js-exp-video-play" href="{$vcp_href|wash}" target="_blank" rel="noopener noreferrer"
           aria-label="{$vcp_label|wash}">
            <img src="{$vcp_preview}" alt="" width="640" height="360" decoding="async">
            <span class="exp-yt-play" aria-hidden="true"></span>
            {if $vcp_title|ne( '' )}<span class="exp-yt-title" aria-hidden="true">{$vcp_title|wash}</span>{/if}
        </a>
    </div>
</div>
{undef $vcp_href $vcp_embed $vcp_label}
{/if}
{undef $vcp_service $vcp_id $vcp_title $vcp_preview}
