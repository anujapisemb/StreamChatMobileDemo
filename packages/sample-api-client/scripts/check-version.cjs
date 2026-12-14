/**
 * The package version must equal the spec's info.version and, when publishing, the git tag.
 * Usage: node scripts/check-version.cjs [tag]   e.g. api-client-v1.2.0
 */
const { version } = require('../package.json');
const spec = require('../openapi.json');

const problems = [];
if (spec.info.version !== version) {
  problems.push(`openapi.json info.version is ${spec.info.version}, package.json is ${version}.`);
}

const tag = process.argv[2];
if (tag && tag !== `api-client-v${version}`) {
  problems.push(`The tag is ${tag}, expected api-client-v${version}.`);
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Version ${version} matches.`);
