// Model attribution: OpenAI assistant with Astra review. Fictional offline reference only.
// Validates DECLARED review receipts, never files, job eligibility or commercial ATS behavior.
const digestPattern = /^[a-f0-9]{64}$/;
const requiredTrue = (obj, fields) => fields.every(field => obj?.[field] === true);
const nonempty = value => typeof value === 'string' && Boolean(value.trim());

export function utcReceiptLabel(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(iso)) return null;
  const date = new Date(iso);
  if (!Number.isFinite(date.valueOf()) || date.toISOString().replace('.000Z', 'Z') !== iso) return null;
  const h = date.getUTCHours();
  const hh = String(h % 12 || 12).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  return iso.slice(0, 10) + ' ' + hh + ':' + mm + (h < 12 ? ' AM UTC' : ' PM UTC');
}

export function evaluateArtifactReview(receipt) {
  const gaps = [];
  if (!receipt || typeof receipt !== 'object') return { status: 'review_pending', gaps: ['receipt_missing'] };
  if (typeof receipt.revision !== 'string' || !receipt.revision.trim() || !digestPattern.test(receipt.artifactDigest || '')
      || receipt.format !== 'pdf') gaps.push('artifact_identity');
  if ((receipt.previousRevision !== null && !nonempty(receipt.previousRevision))
      || receipt.revision === receipt.previousRevision || receipt.supersedes !== receipt.previousRevision
      || !requiredTrue(receipt, ['approvedMasterPreserved', 'roleSourceReviewed', 'narrativeEvidenceReviewed',
        'exclusionsReviewed', 'educationTrainingSkillsSeparated'])) gaps.push('provenance_or_revision');
  const visual = receipt.visual;
  const textual = receipt.textual;
  if (!nonempty(visual?.receiptId) || visual.artifactDigest !== receipt.artifactDigest || !requiredTrue(visual, [
    'allPagesRendered', 'allPagesInspected', 'designPreserved', 'spacingReviewed', 'pageBalanceReviewed',
    'noClipping', 'noOverlap', 'noFiller'
  ]) || !Number.isInteger(visual?.expectedPages) || visual.expectedPages < 1
      || visual.renderedPages !== visual.expectedPages) gaps.push('visual_review');
  if (!nonempty(textual?.receiptId) || textual.receiptId === visual?.receiptId
      || textual.artifactDigest !== receipt.artifactDigest || !requiredTrue(textual, [
    'actualFileExtracted', 'selectableText', 'readingOrderReviewed', 'requiredTermsRetained', 'excludedTermsAbsent'
  ])) gaps.push('text_review');
  if (!['internal_rubric_only', 'not_measured'].includes(receipt.atsClaim)) gaps.push('unsupported_ats_claim');
  if (!utcReceiptLabel(receipt.timestampUtc) || utcReceiptLabel(receipt.timestampUtc) !== receipt.timestampDisplay) gaps.push('timestamp_review');
  return { status: gaps.length ? 'review_pending' : 'ready_for_owner_review', gaps };
}
