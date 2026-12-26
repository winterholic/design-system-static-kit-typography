import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'../..');
const sha=process.env.VERCEL_GIT_COMMIT_SHA??process.env.GITHUB_SHA??'';
const buildId=process.env.VERCEL_DEPLOYMENT_ID??process.env.BUILD_ID??'migration-local';
const app="typography";
export default {
  turbopack:{root},outputFileTracingRoot:root,poweredByHeader:false,
  experimental:{caseSensitiveRoutes:true},skipTrailingSlashRedirect:true,
  outputFileTracingIncludes:{
    '/fonts/[file]':['./assets/fonts/*.woff2'],
    '/materials/**/*':['./public/palette-library-index.json'], '/explore/materials':['./public/explore-palette-verdicts.json'],
  },
  env:{DSK_STUDIO_PROBE:'0',STATIC_KIT_BUILD_GIT_SHA:sha,STATIC_KIT_BUILD_ID:buildId},
  async generateBuildId(){return buildId;},
  async headers(){return [
    {source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'Content-Security-Policy',value:"frame-ancestors 'self'; object-src 'none'"},
      {key:'X-Frame-Options',value:'SAMEORIGIN'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      ...(app==='qa'?[{key:'X-Robots-Tag',value:'noindex, nofollow'}]:[])]},
    {source:'/previews/:key([0-9a-f]{32}).svg',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
    {source:'/chart-catalog-previews/:key([0-9a-f]{64}).svg',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
  ];},
  async rewrites(){return {beforeFiles:[{source:'/gallery',destination:'/gallery/index.html'},{source:'/gallery/',destination:'/gallery/index.html'}],
    fallback:['/examples','/test-lab'].map(base=>({source:base+'/:path*',destination:base+'/:path*/index.html'}))};},
};
