{def $sv_dm = $node.data_map
     $sv_type = cond( is_set( $node.data_map.video_type ), $node.data_map.video_type.data_text|downcase, '' )
     $sv_id = cond( and( is_set( $node.data_map.video_identifier ), $node.data_map.video_identifier.has_content ), $node.data_map.video_identifier.content, '' )
     $sv_poster = ''}
{if and( $sv_type|eq( '' ), is_set( $sv_dm.video_type ) )}{set $sv_type = cond( $sv_dm.video_type.data_int|eq( 2 ), 'vimeo', $sv_dm.video_type.data_int|eq( 3 ), 'dailymotion', $sv_dm.video_type.data_int|eq( 4 ), 'upload', 'youtube' )}{/if}
{if and( $sv_type|contains( 'vimeo' ), $sv_id|ne( '' ) )}
{if and( is_set( $sv_dm.poster ), $sv_dm.poster.has_content )}
{set $sv_poster = $sv_dm.poster.content['cjw_i770'].url|ezroot( 'no' )}
{else}
{set $sv_poster = video_thumbnail( 'vimeo', $sv_id )}
{set $sv_poster = cond( $sv_poster|ne( '' ), $sv_poster|ezroot( 'no' ), 'images/video_poster.png'|ezdesign( 'no' ) )}
{/if}
        <div class="embed-video-container">
                <a data-fancybox="{$view_type|wash}{if is_set( $block.id )}-{$block.id|wash}{/if}" href="https://vimeo.com/{$sv_id|wash}?dnt=1" title="{$node.name|wash}" class="cjw-video-slide-link">
                    <span class="cjw-video-slide-media">
                        <img class="cjw-video-slide-poster" src="{$sv_poster|wash}" alt="{$node.name|wash}" />
                        <img class="play" src={'icons/icon-play.png'|ezimage} alt="" />
                    </span>
{if and( is_set( $sv_dm.teaser_intro ), $sv_dm.teaser_intro.has_content )}
                    <div class="ezxmltext-field">{$sv_dm.teaser_intro.content.output.output_text}</div>
{elseif and( is_set( $sv_dm.description ), $sv_dm.description.has_content )}
                    <div class="ezxmltext-field">{$sv_dm.description.content.output.output_text}</div>
{/if}
                </a>
        </div>
{/if}
{undef $sv_dm $sv_type $sv_id $sv_poster}
