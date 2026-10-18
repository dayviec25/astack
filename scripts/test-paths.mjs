export const TEST_PATH = [
  /(^|\/)(tests?|__tests__|androidTest|e2e|\.maestro|maestro)\//,
  /\.(test|spec)\.[^/]+$/,
  /Tests?\.(swift|kt|java)$/,
  /_test\.(go|rs|py)$/,
  /(^|\/)test_[^/]*\.py$/,
];
