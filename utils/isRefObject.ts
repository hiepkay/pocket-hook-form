import {RefObject} from 'react';
import isObject from './isObject';

export default (value: any): value is RefObject<any> =>
  isObject(value) && 'current' in value;
