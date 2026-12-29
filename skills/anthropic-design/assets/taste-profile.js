/* anthropic-design · taste-profile.js — 图例的口味参数表。
 *
 * 两种配色共用一份图源码,口味参数也共用一份,写在 ../../apple-design/assets/taste-profile.js。
 * 记录是分开记的:在 anthropic 里说「太艳」,不会动 apple 的浓淡;「字太小」这类各风格通用的话,
 * 会按 design-taste 的规则以半份分量传过去。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../apple-design/assets/taste-profile.js'));
  else root.AnthropicTasteProfile = factory(root.FigureTasteProfile);
})(this, function (P) {
  'use strict';
  return P.make('anthropic');
});
