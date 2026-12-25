import type { APIContext } from 'astro';
import { redirectTo } from '../lib/redirect';

export function GET({ site }: APIContext) {
  return redirectTo('en', 'experience', site);
}
