import {FieldElement} from '../models/type';

export default (element: FieldElement): element is HTMLInputElement =>
  'type' in element && element.type === 'checkbox';
