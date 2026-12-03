/* Local Home-feed policy, loaded alongside the unmodified upstream userscript. */
(function (root) {
  'use strict';
  function membersBadge(node, inBadge) {
    if (!node || typeof node !== 'object') return false;
    return Object.keys(node).some(function (key) {
      var value = node[key];
      var badge = inBadge || /badge|thumbnailOverlay/i.test(key);
      if (badge && typeof value === 'string') {
        if (/^BADGE_STYLE_TYPE_MEMBERS_ONLY$|^SPONSOR_ONLY$/.test(value)) return true;
        if (/^(members[ -]only|members first|kun for medlemmer|bare for medlemmer|kun medlemmer)$/i.test(value.trim())) return true;
      }
      // Titles, menus and channel metadata are not membership indicators.
      if (/^(title|menu|ownerBadges|navigationEndpoint|accessibility)$/.test(key) && !badge) return false;
      return value && typeof value === 'object' && membersBadge(value, badge);
    });
  }
  function isMemberCard(item) {
    if (!item || typeof item !== 'object') return false;
    var card = item.tileRenderer || item.videoRenderer || item.gridVideoRenderer || item.lockupViewModel;
    return !!card && membersBadge(card, false);
  }
  function filterHome(data, hash) {
    if (!data || typeof data !== 'object') return data;
    var browse = null;
    var tracking = data.responseContext && data.responseContext.serviceTrackingParams || [];
    tracking.forEach(function (service) {
      (service.params || []).forEach(function (param) { if (param.key === 'browse_id') browse = param.value; });
    });
    var home = browse ? /^(FEwhat_to_watch|FEhome)$/.test(browse) : /^(#?\/?|#\/\?(?:.*&)?browseId=FEwhat_to_watch(?:&.*)?)$/.test(hash || '');
    if (!home) return data;
    function walk(node) {
      if (!node || typeof node !== 'object') return;
      Object.keys(node).forEach(function (key) {
        var value = node[key];
        if (Array.isArray(value)) {
          if (key === 'items' || key === 'contents' || key === 'continuationItems') value = node[key] = value.filter(function (item) { return !isMemberCard(item); });
          value.forEach(walk);
        } else if (value && typeof value === 'object') walk(value);
      });
    }
    // Only browse content; never player data or account/settings responses.
    if (data.contents && !data.contents.singleColumnWatchNextResults) walk(data.contents);
    if (data.continuationContents) walk(data.continuationContents);
    if (data.onResponseReceivedActions) walk(data.onResponseReceivedActions);
    return data;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { filterHome: filterHome, isMemberCard: isMemberCard };
  if (!root || !root.location || root.__tizenTubeLocalFilter) return;
  var parse = root.JSON.parse;
  root.JSON.parse = function () {
    var result = parse.apply(this, arguments);
    try { return filterHome(result, root.location.hash); } catch (_) { return result; }
  };
  root.__tizenTubeLocalFilter = 'home-members-v1';
})(typeof window !== 'undefined' ? window : null);
