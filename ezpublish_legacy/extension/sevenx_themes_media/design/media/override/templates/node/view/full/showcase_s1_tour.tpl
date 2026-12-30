{* The tour of the demo content (/exponential-live): the page whose object has the remote id showcase-s1-tour. Its
   children (ng_shortcut) are the stops, in priority order: title = headline, teaser_title = where it is,
   teaser_intro = why it matters (first paragraph) and the "try it" links (second paragraph), image = screenshot.
   The speed card after the Velocity stop reads showcase/speed (the last measurement, made by an administrator); it
   is shown only where that module exists, which a default installation does not have. *}
{def $stops = fetch( 'content', 'list', hash( 'parent_node_id', $node.node_id,
                                              'class_filter_type', 'include', 'class_filter_array', array( 'ng_shortcut' ),
                                              'sort_by', array( 'priority', true() ) ) )
     $speed = ezmodule( 'showcase/speed' )
     $stop_map = false()
     $img = false()
     $no = 0}
<div class="view-type view-type-full exp-tour">

    <header class="exp-tour-hero">
        <div class="container">
            <p class="exp-tour-eyebrow">Exponential, live</p>
            <h1>See Exponential at its best, live on this server</h1>
            <div class="exp-tour-lead">{if $node.data_map.teaser_intro.has_content}{attribute_view_gui attribute=$node.data_map.teaser_intro}{else}<p>A guided tour of Exponential 6 on this server and in its documentation: twenty-four stops, from layouts and the admin to the headless contract, apps, encryption, serverless operation and Velocity, in twenty to thirty minutes. Every button opens the real thing.</p>{/if}</div>
            <ul class="exp-tour-facts">
                <li><strong>{$stops|count}</strong> stops</li>
                <li><strong>20 to 30</strong> minutes</li>
                <li>Exponential <strong>{fetch( 'setup', 'version' )|wash}</strong></li>
                <li>PHP <strong>8.0 to 8.6</strong></li>
                <li>No mock-ups</li>
            </ul>
            <div class="exp-tour-actions">
                {if $stops|count}<a class="exp-tour-btn is-primary" href="#stop-1">Start the tour</a>{/if}
                {if $speed}<a class="exp-tour-btn" href="#exp-tour-speed">Compare the speed</a>
                {/if}<a class="exp-tour-btn" href="/admin/content/dashboard">Open the admin</a>
            </div>
        </div>
    </header>

    {if $stops|count}
    <nav class="exp-tour-index" aria-label="Stops of the tour">
        <div class="container">
            <ol>
            {foreach $stops as $stop}
                {set $no = $no|inc}
                <li><a href="#stop-{$no}">{$stop.data_map.title.content|wash}</a></li>
            {/foreach}
            </ol>
        </div>
    </nav>
    {/if}

    <div class="container exp-tour-stops">
    {set $no = 0}
    {foreach $stops as $stop}
        {set $no = $no|inc
             $stop_map = $stop.data_map
             $img = false()}
        <section class="exp-tour-stop" id="stop-{$no}" aria-labelledby="stop-{$no}-title">
            {if $stop_map.image.has_content}
                {set $img = $stop_map.image.content}
                <figure class="exp-tour-shot">
                    <a href={$img.original.url|ezroot} target="_blank" rel="noopener" title="Open the screenshot at full size">
                        <img src={$img.i770.url|ezroot}
                             srcset="{$img.i770.url|ezroot( 'no' )} {$img.i770.width}w, {$img.i1320.url|ezroot( 'no' )} {$img.i1320.width}w, {$img.original.url|ezroot( 'no' )} {$img.original.width}w"
                             sizes="(max-width: 991px) 100vw, 58vw"
                             width="{$img.i770.width}" height="{$img.i770.height}"
                             loading="{if $no|le(2)}eager{else}lazy{/if}" alt="Screenshot: {$stop.data_map.title.content|wash}" />
                    </a>
                </figure>
            {else}
                <div class="exp-tour-shot is-empty" aria-hidden="true"></div>
            {/if}
            <div class="exp-tour-body">
                <span class="exp-tour-no" aria-hidden="true">{$no}</span>
                <span class="exp-tour-where">{$stop_map.teaser_title.content|wash}</span>
                <h2 id="stop-{$no}-title">{$stop.data_map.title.content|wash}</h2>
                <div class="exp-tour-text">{attribute_view_gui attribute=$stop_map.teaser_intro}</div>
            </div>
        </section>
        {if and( $speed, $stop.object.remote_id|eq( 'showcase-s1-stop-04' ) )}
        <section class="exp-tour-speed" id="exp-tour-speed" aria-labelledby="exp-tour-speed-title">
            <h2 id="exp-tour-speed-title">The same pages, Apache and Velocity</h2>
            <p>The same pages of this site, measured on this server through Apache with PHP-FPM and through Exponential Velocity: the median time until the page arrives, once from the cache and once rendered.</p>
            <div class="exp-tour-speed-out" aria-live="polite" data-exp-speed-url={'showcase/speed'|ezurl}><p>Loading the last measurement...</p></div>
            <small>Measured from the server itself on demand of an administrator, never by your visit. Both servers run the same installation, the same database and the same caches.</small>
        </section>
        {/if}
    {/foreach}
    </div>

    <footer class="exp-tour-end">
        <div class="container">
            <h2>That was Exponential 6</h2>
            <p>Everything on this tour is the shipped product on an ordinary server: open source, installed in one command, and documented.</p>
            <div class="exp-tour-actions">
                <a class="exp-tour-btn is-primary" href="https://github.com/se7enxweb/exponential" rel="noopener">Exponential on GitHub</a>
                <a class="exp-tour-btn" href="https://latest.demo.exponential.earth/" rel="noopener">A fresh demo, rebuilt every two hours</a>
                <a class="exp-tour-btn" href="#stop-1">Back to the start</a>
            </div>
        </div>
    </footer>
</div>
{* the dark/light admin links and the speed card: javascript/exp-showcase-tour.js (sevenx_themes_media) *}
{ezscript( array( 'exp-showcase-tour.js' ) )}
{undef $stops $speed $stop_map $img $no}
