"use strict";
// GAP-C01: candidate platform registry, venue audit importer, guarded local planning,
// read-only Zenodo sandbox and DataCite adapters. No production writes, agents or credentials.
// All unverified routes remain disabled. Source directory: https://open-source-research-initiative.github.io/data/publications-venues-venues.json
const registry=[
  {
    "name": "Zenodo",
    "kind": "repository",
    "capability": "documented_sandbox_api",
    "source": "https://developers.zenodo.org/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "Figshare",
    "kind": "repository",
    "capability": "documented_publish_api",
    "source": "https://docs.figshare.com/v2/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "Harvard Dataverse",
    "kind": "repository",
    "capability": "documented_permission_dependent_api",
    "source": "https://guides.dataverse.org/en/6.5/api/native-api.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "HAL",
    "kind": "repository",
    "capability": "documented_search_and_moderated_sword_deposit",
    "source": "https://api.archives-ouvertes.fr/docs/sword",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Deposit authorization and moderation required; no automatic acceptance."
  },
  {
    "name": "OSF",
    "kind": "repository",
    "capability": "documented_oauth_project_and_file_api",
    "source": "https://developer.osf.io/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Project API not proof of preprint eligibility; check individual server policy."
  },
  {
    "name": "Mendeley Data",
    "kind": "repository",
    "capability": "documented_dataset_api_content_restriction",
    "source": "https://data.mendeley.com/api/docs/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Do not deposit current AI-generated synthetic fixture: https://data.mendeley.com/faq excludes AI/LLM-generated datasets."
  },
  {
    "name": "Hugging Face",
    "kind": "repository",
    "capability": "documented_authorized_repository_upload",
    "source": "https://huggingface.co/docs/huggingface_hub/main/guides/upload",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "GitHub",
    "kind": "repository",
    "capability": "documented_authorized_release_api",
    "source": "https://docs.github.com/en/rest/releases",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "Software Heritage",
    "kind": "repository",
    "capability": "documented_source_archive_webhook",
    "source": "https://docs.softwareheritage.org/user/save_code_now/webhooks/index.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Source archival, not scholarly publication; verify rights and public origin."
  },
  {
    "name": "Internet Archive",
    "kind": "repository",
    "capability": "documented_authenticated_archive_upload",
    "source": "https://internetarchive.readthedocs.io/en/stable/api.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Archival only, authorized rights-cleared material; no peer review."
  },
  {
    "name": "arXiv",
    "kind": "preprint",
    "capability": "moderated_submission_only_for_this_project",
    "source": "https://info.arxiv.org/help/submit/index.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "TechRxiv",
    "kind": "preprint",
    "capability": "documented_preprint_route_partial",
    "source": "https://conferences.ieeeauthorcenter.ieee.org/get-published/post-your-paper/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "IEEE acknowledges preprint route; direct platform rules inaccessible; fee and automation permissions unverified."
  },
  {
    "name": "SSRN",
    "kind": "preprint",
    "capability": "documented_author_submission_screening",
    "source": "https://www.elsevier.support/ssrn/answer/get-started",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Author account and substantive human contribution required; AI disclosure and submission volume restrictions; https://www.elsevier.support/ssrn/answer/AI"
  },
  {
    "name": "Preprints.org",
    "kind": "preprint",
    "capability": "documented_author_submission_screening",
    "source": "https://www.preprints.org/help-center/submission-guidelines",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Author submission and screening; verify current fee, scope and AI requirements before action."
  },
  {
    "name": "Research Square",
    "kind": "preprint",
    "capability": "documented_author_submission_screening",
    "source": "https://support.researchsquare.com/support/solutions/articles/6000271843-how-do-i-submit-a-preprint-",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Author-managed submission and quality check; no unattended submission established."
  },
  {
    "name": "engrxiv",
    "kind": "preprint",
    "capability": "documented_moderated_preprint_partial",
    "source": "https://blog.engrxiv.org/2026/09/call-for-moderators",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Official moderation evidence; detailed submission page inaccessible; fees and automation permissions unverified."
  },
  {
    "name": "SocArXiv",
    "kind": "preprint",
    "capability": "documented_disciplinary_premoderation",
    "source": "https://socopen.org/moderation-policy/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Social science scope; verify human authorship and current AI policy https://socopen.org/ai-policy/; no automatic acceptance."
  },
  {
    "name": "MetaArXiv",
    "kind": "preprint",
    "capability": "documented_community_preprint_partial",
    "source": "https://help.osf.io/article/691-preprint-moderation-policies",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Community-specific scope and moderation; specific submission rules and fees need checking."
  },
  {
    "name": "SciELO Preprints",
    "kind": "preprint",
    "capability": "documented_orcid_author_submission",
    "source": "https://preprints.scielo.org/index.php/scielo/about/submissions",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "ORCID registration and editorial screening; no unattended submission established."
  },
  {
    "name": "bioRxiv",
    "kind": "preprint",
    "capability": "documented_life_sciences_scope",
    "source": "https://www.biorxiv.org/about-biorxiv",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Current governance manuscript outside life-science scope; do not submit. Human intellectual input required: https://connect.biorxiv.org/news/2026/10/20/approach_to_ai"
  },
  {
    "name": "JOSS",
    "kind": "journal_or_review",
    "capability": "documented_no_fee_editorial_submission",
    "source": "https://joss.readthedocs.io/en/latest/submitting.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Substantive software contribution and review; not ready for submission."
  },
  {
    "name": "JMLR",
    "kind": "journal_or_review",
    "capability": "documented_no_publication_fee_editorial_route",
    "source": "https://www.jmlr.org/author-info.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Scope and editorial approval required; check overlap and author obligations."
  },
  {
    "name": "JAIR",
    "kind": "journal_or_review",
    "capability": "documented_zero_fee_editorial_route",
    "source": "https://jair.org/index.php/jair/about/submissions",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "No submission or publication fee; substantive original human contribution, reproducibility checklist and exclusive review required."
  },
  {
    "name": "TMLR",
    "kind": "journal_or_review",
    "capability": "documented_openreview_editorial_route",
    "source": "https://jmlr.org/tmlr/author-guide.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Author profile, disclosure and editorial approval required; no auto-acceptance."
  },
  {
    "name": "TACL",
    "kind": "journal_or_review",
    "capability": "documented_review_policy_partial",
    "source": "https://www.aclweb.org/adminwiki/index.php/ACL_Policies_for_Submission%2C_Review_and_Citation",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "ACL review policy available; direct current journal submission page inaccessible; reconfirm fees, submission caps, scope and AI rules."
  },
  {
    "name": "OpenReview",
    "kind": "journal_or_review",
    "capability": "documented_venue_scoped_api",
    "source": "https://docs.openreview.net/reference/api-v2",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Venue invitation, identity, policy and editorial acceptance required."
  },
  {
    "name": "Episciences",
    "kind": "journal_or_review",
    "capability": "documented_overlay_journal_route",
    "source": "https://doc.episciences.org/en/submission/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Requires eligible repository preprint and journal editorial review; no APC per https://doc.episciences.org/en/"
  },
  {
    "name": "Peer Community In",
    "kind": "journal_or_review",
    "capability": "documented_preprint_review_route",
    "source": "https://peercommunityin.org/submit-a-preprint-to-pci/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Relevant community reviews preprint; free transfer to Peer Community Journal after recommendation, not guaranteed acceptance."
  },
  {
    "name": "Journal of Open Research Software",
    "kind": "journal_or_review",
    "capability": "documented_fee_bearing_directory_route",
    "source": "https://doaj.org/toc/2049-9647",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "DOAJ reports APC up to GBP 865 and waiver policy; publisher page inaccessible. Block unless zero fee independently confirmed."
  },
  {
    "name": "Journal of Open Source Education",
    "kind": "journal_or_review",
    "capability": "documented_education_software_route",
    "source": "https://jose.theoj.org/about",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Educational materials/software scope and major author contribution; verify fee and current submission requirements."
  },
  {
    "name": "ORCID",
    "kind": "identity_or_index",
    "capability": "consent_dependent_profile_sync",
    "source": "https://support.orcid.org/hc/en-us/articles/360006894594-Auto-updates-in-third-party-systems-DataCite",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "DataCite",
    "kind": "identity_or_index",
    "capability": "consent_dependent_orcid_sync",
    "source": "https://support.datacite.org/docs/datacite-and-orcid",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "Crossref",
    "kind": "identity_or_index",
    "capability": "documented_public_metadata_api",
    "source": "https://www.crossref.org/documentation/retrieve-metadata/rest-api/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "Google Scholar",
    "kind": "identity_or_index",
    "capability": "documented_crawler_inclusion",
    "source": "https://scholar.google.com/intl/en/scholar/inclusion.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Scholarly crawler guidelines only; no automatic indexing guarantee or profile writes."
  },
  {
    "name": "Semantic Scholar",
    "kind": "identity_or_index",
    "capability": "documented_read_only_graph_api",
    "source": "https://api.semanticscholar.org/api-docs/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "OpenAlex",
    "kind": "identity_or_index",
    "capability": "documented_free_quota_metadata_api",
    "source": "https://help.openalex.org/api/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false
  },
  {
    "name": "OpenAIRE",
    "kind": "identity_or_index",
    "capability": "documented_research_graph_metadata_api",
    "source": "https://graph.openaire.eu/docs/apis/graph-api/",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Read-only discovery; indexing not guaranteed."
  },
  {
    "name": "ResearchGate",
    "kind": "identity_or_index",
    "capability": "documented_author_managed_research_sharing",
    "source": "https://help.researchgate.net/research-and-publications/how-to-add-research",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Copyright and account eligibility required; no authorized unattended API established."
  },
  {
    "name": "CORE",
    "kind": "identity_or_index",
    "capability": "documented_metadata_api_partial",
    "source": "https://www.nature.com/articles/s41597-023-02208-w",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Service authors describe API; current official service docs inaccessible. Confirm free tier, credentials, and use terms before implementation."
  },
  {
    "name": "DBLP",
    "kind": "identity_or_index",
    "capability": "documented_bibliographic_search_api",
    "source": "https://dblp.org/faq/13501473.html",
    "fee_status": "requires_item_specific_check",
    "production_enabled": false,
    "restriction": "Read-only publication search, no direct indexing promise."
  }
];
const roles=["chief_scientist","research_discovery","gap_analysis","experiment","statistics","citation_verification","integrity","manuscript","technical_review","venue_discovery","submission","publication","doi_verification","orcid_sync","impact_monitoring"];
function auditVenues(input){if(!Array.isArray(input))throw Error("Expected array");const ids=new Set();return input.map(v=>{if(!v||typeof v.id!=="string"||!v.id||typeof v.name!=="string"||!v.name||ids.has(v.id))throw Error("Invalid or duplicate venue ID");ids.add(v.id);return {id:v.id,name:v.name,kind:v.kind||null,submission_fee:v.route?.submission_fee??"unknown",publication_fee:v.route?.publication_fee??"unknown",eligibility:v.route?.eligibility??"unknown",review:v.review?.type??"unknown",ai_policy:v.ai_policy?.compatibility??"unknown",quality:v.quality?.status??"unknown",author_guidelines:v.author_guidelines??null,decision:"manual_source_recheck_required"}})}
function plan(stage,record){const stages=["research","verification","manuscript","independent_review","author_approval","venue_check","submission","publication","doi","indexing"];if(!stages.includes(stage))throw Error("Unknown stage");if(!record||typeof record.work_id!=="string"||!record.work_id.trim())throw Error("Missing work ID");if(stages.indexOf(stage)>=stages.indexOf("submission"))return {stage,decision:"blocked_external_action",reason:"Production writes are not implemented; independent human and per-version author approval plus venue policy and secure authorization required."};return {stage,decision:"prepare_only"}}
async function sandboxInspect(id,token,request){if(typeof id!=="string"||!/^[1-9][0-9]{0,15}$/.test(id))throw Error("Invalid existing sandbox ID");if(typeof token!=="string"||!token.trim())throw Error("Missing sandbox token");const url="https://sandbox.zenodo.org/api/deposit/depositions/"+id;const res=await request(url,{method:"GET",headers:{Authorization:"Bearer "+token,Accept:"application/json"},redirect:"error"});if(!res.ok)throw Error("Sandbox read failed: "+res.status);const data=await res.json();if(String(data.id)!==id)throw Error("Mismatched record");return {id,state:data.state??null,submitted:data.submitted===true,synthetic_test_marker:typeof data.metadata?.title==="string"&&data.metadata.title.startsWith("GAP SANDBOX TEST ONLY"),publication_performed:false}}
async function verifyDoi(doi,request){if(typeof doi!=="string"||!/^10\.\d{4,9}\/\S+$/.test(doi)||doi.length>512)throw Error("Invalid DOI");const url="https://api.datacite.org/dois/"+encodeURIComponent(doi);const r=await request(url,{method:"GET",redirect:"error",headers:{Accept:"application/vnd.api+json"}});if(r.status===404)return {doi,found:false,orcid_synced:false};if(!r.ok)throw Error("DOI read failed: "+r.status);const j=await r.json();if(j.data?.attributes?.doi?.toLowerCase()!==doi.toLowerCase())throw Error("Mismatched DOI");return {doi,found:true,state:j.data.attributes.state??null,orcid_synced:false}}
module.exports={registry,roles,auditVenues,plan,sandboxInspect,verifyDoi};
if(require.main===module){
 const fs=require("node:fs");
 const [cmd,arg]=process.argv.slice(2);
 (async()=>{
 if(cmd==="registry") console.log(JSON.stringify({registry,roles},null,2));
 else if(cmd==="audit"&&arg) console.log(JSON.stringify(auditVenues(JSON.parse(fs.readFileSync(arg,"utf8"))),null,2));
 else if(cmd==="sandbox-inspect") console.log(JSON.stringify(await sandboxInspect(arg,process.env.ZENODO_SANDBOX_TOKEN,fetch),null,2));
 else if(cmd==="doi-verify") console.log(JSON.stringify(await verifyDoi(arg,fetch),null,2));
 else throw Error("Use registry | audit <directory.json> | sandbox-inspect <existing-id> | doi-verify <doi>");
 })().catch(e=>{console.error(e.message);process.exitCode=1});
}
