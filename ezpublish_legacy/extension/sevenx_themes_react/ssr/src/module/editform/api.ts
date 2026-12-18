/**
 * The edit form of a draft as the kernel's API answers it (editorial.drafts.form, with the field states of
 * expApiFormFieldState and the page around the fields), and the rules for which forms React draws: everything else is
 * the PHP design's (lib.ts EDIT_FORM_CLASSES, EDIT_FORM_DATATYPES).
 */

import { EDIT_FORM_CLASSES, EDIT_FORM_DATATYPES } from '../../lib.js';

export interface ApiFormField {
  id: number;
  classAttributeId: number;
  identifier: string;
  name: string;
  description: string;
  datatype: string;
  category: string;
  required: boolean;
  informationCollector: boolean;
  canTranslate: boolean;
  groupedInput: boolean;
  hidden: boolean;
  dataText: string | null;
  settings: { dataInt1: number };
  state: Record<string, unknown> | null;
}

export interface ApiFormPage {
  locked: boolean;
  blocks: { template: string; html: string }[];
  stylesheets: string[];
  scripts: string[];
}

export interface ApiForm {
  objectId: number;
  version: number;
  language: string;
  languageName: string;
  initialLanguage: string;
  objectName: string;
  classIdentifier: string;
  className: string;
  classDescription: string;
  categories: { default: string; names: { identifier: string; name: string }[] };
  formToken: string | null;
  redirectAfter: string;
  fields: ApiFormField[];
  page: ApiFormPage | null;
}

/** The GraphQL selection of editorial.drafts.form that the form needs. */
export const EDIT_FORM_FIELDS = `objectId version language languageName initialLanguage objectName classIdentifier className classDescription
  categories { default names { identifier name } } formToken redirectAfter
  fields { id classAttributeId identifier name description datatype category required informationCollector canTranslate groupedInput hidden dataText settings { dataInt1 } state }
  page { locked blocks { template html } stylesheets scripts }`;

/** Why React does not draw this form (the reason the PHP hand-off names), or null when it does. */
export function editFormDecline(form: ApiForm): string | null {
  if (!EDIT_FORM_CLASSES.includes(form.classIdentifier)) return `edit form: ${form.classIdentifier} not ported`;
  if (!form.page) return 'edit form: no page from the API';
  if (form.page.locked) return 'edit form: locked';
  if (form.formToken === null) return 'edit form: no form token';
  for (const f of form.fields) {
    if (!EDIT_FORM_DATATYPES.includes(f.datatype)) return `edit form: ${f.datatype} not ported`;
    if (f.hidden) return `edit form: ${f.identifier} hidden`;
    // a field that is not translated is shown, not edited, in a translation: media's view of it
    if (!f.canTranslate && form.language !== form.initialLanguage) return 'edit form: not translatable field';
    if (f.datatype === 'xrowmetadata' && !f.state) return 'edit form: no metadata state';
  }
  return null;
}
