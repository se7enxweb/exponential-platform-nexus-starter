/**
 * node/view/tagcloud.tpl of media (content/view/tagcloud/<node>) with eztags' tagcloud.tpl inside: the tags used by
 * the content under the node, by keyword, each sized by its use (a class in steps of 10 percent; the exact size in
 * data-font-size). An empty cloud is not drawn here: media then tries the ezkeyword keywords, which the PHP page does.
 */

import { Fragment, type ReactElement } from 'react';
import { phpFloat, tagCloudSizeClass } from '../lib.js';
import type { TagCloudData } from '../types.js';

export function TagCloud({ cloud }: { cloud: TagCloudData }): ReactElement {
  return (
    <>
      <header className="full-page-header text-center no-breadcrumbs">
        <div className="container">
          <h1 className="full-page-title">Topics</h1>
        </div>
      </header>
      <div className="container site-tag-cloud">
        <p className="text-center">{`The topics people write about on ${cloud.name}. The bigger the word, the more there is to read.`}</p>
        <div className="site-tag-cloud-tags">
          {/* tagcloud.tpl writes a space before every tag, which keeps the inline tags apart */}
          {cloud.tags.map((tag) => (
            <Fragment key={tag.href}>
              {' '}
              <a href={tag.href} className={`eztags-cloud-item ${tagCloudSizeClass(tag.fontSize)}`} data-font-size={phpFloat(tag.fontSize)} title={`${tag.count} objects tagged with '${tag.keyword}'`}>
                {tag.keyword}
              </a>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
