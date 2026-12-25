import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateArtifactReview, utcReceiptLabel } from './Artifact_Review.mjs';

// Fictional declared receipts, never real applicants or documents.
const base = {
  "revision": "fictional-r2",
  "previousRevision": "fictional-r1",
  "supersedes": "fictional-r1",
  "artifactDigest": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "format": "pdf",
  "approvedMasterPreserved": true,
  "roleSourceReviewed": true,
  "narrativeEvidenceReviewed": true,
  "exclusionsReviewed": true,
  "educationTrainingSkillsSeparated": true,
  "visual": {
    "receiptId": "visual-fixture",
    "artifactDigest": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "allPagesRendered": true,
    "allPagesInspected": true,
    "designPreserved": true,
    "spacingReviewed": true,
    "pageBalanceReviewed": true,
    "noClipping": true,
    "noOverlap": true,
    "noFiller": true,
    "expectedPages": 2,
    "renderedPages": 2
  },
  "textual": {
    "receiptId": "text-fixture",
    "artifactDigest": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "actualFileExtracted": true,
    "selectableText": true,
    "readingOrderReviewed": true,
    "requiredTermsRetained": true,
    "excludedTermsAbsent": true
  },
  "atsClaim": "internal_rubric_only",
  "timestampUtc": "2026-12-25T00:05:00Z",
  "timestampDisplay": "2026-12-25 12:05 AM UTC"
};
const cases = [
  [
    "all declared evidence",
    {},
    [],
    []
  ],
  [
    "first revision explicit null",
    {
      "previousRevision": null,
      "supersedes": null
    },
    [],
    []
  ],
  [
    "missing superseded record",
    {},
    [
      "previousRevision",
      "supersedes"
    ],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "revision same as prior",
    {
      "revision": "fictional-r1"
    },
    [],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "wrong superseded revision",
    {
      "supersedes": "fictional-r0"
    },
    [],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "unreviewed source",
    {
      "roleSourceReviewed": false
    },
    [],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "unsupported narrative",
    {
      "narrativeEvidenceReviewed": false
    },
    [],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "excluded content unresolved",
    {
      "exclusionsReviewed": false
    },
    [],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "training and degree conflated",
    {
      "educationTrainingSkillsSeparated": false
    },
    [],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "master overwritten",
    {
      "approvedMasterPreserved": false
    },
    [],
    [
      "provenance_or_revision"
    ]
  ],
  [
    "missing visual receipt",
    {
      "visual": null
    },
    [],
    [
      "visual_review"
    ]
  ],
  [
    "old artifact digest in visual",
    {
      "visual": {
        "artifactDigest": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
      }
    },
    [],
    [
      "visual_review"
    ]
  ],
  [
    "last page missing",
    {
      "visual": {
        "renderedPages": 1
      }
    },
    [],
    [
      "visual_review"
    ]
  ],
  [
    "clipping",
    {
      "visual": {
        "noClipping": false
      }
    },
    [],
    [
      "visual_review"
    ]
  ],
  [
    "spacing gap",
    {
      "visual": {
        "spacingReviewed": false
      }
    },
    [],
    [
      "visual_review"
    ]
  ],
  [
    "page balance filler",
    {
      "visual": {
        "noFiller": false
      }
    },
    [],
    [
      "visual_review"
    ]
  ],
  [
    "text receipt absent",
    {
      "textual": null
    },
    [],
    [
      "text_review"
    ]
  ],
  [
    "same receipt not independent",
    {
      "textual": {
        "receiptId": "visual-fixture"
      }
    },
    [],
    [
      "text_review"
    ]
  ],
  [
    "stale text digest",
    {
      "textual": {
        "artifactDigest": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
      }
    },
    [],
    [
      "text_review"
    ]
  ],
  [
    "image only PDF",
    {
      "textual": {
        "selectableText": false
      }
    },
    [],
    [
      "text_review"
    ]
  ],
  [
    "excluded term remains",
    {
      "textual": {
        "excludedTermsAbsent": false
      }
    },
    [],
    [
      "text_review"
    ]
  ],
  [
    "wrong reading order",
    {
      "textual": {
        "readingOrderReviewed": false
      }
    },
    [],
    [
      "text_review"
    ]
  ],
  [
    "commercial ATS assertion",
    {
      "atsClaim": "100% ATS pass"
    },
    [],
    [
      "unsupported_ats_claim"
    ]
  ],
  [
    "ATS not measured",
    {
      "atsClaim": "not_measured"
    },
    [],
    []
  ],
  [
    "wrong AM PM",
    {
      "timestampDisplay": "2026-12-25 12:05 PM UTC"
    },
    [],
    [
      "timestamp_review"
    ]
  ],
  [
    "invalid date",
    {
      "timestampUtc": "2026-02-30T00:05:00Z"
    },
    [],
    [
      "timestamp_review"
    ]
  ],
  [
    "wrong format",
    {
      "format": "png"
    },
    [],
    [
      "artifact_identity"
    ]
  ],
  [
    "missing file hash",
    {
      "artifactDigest": ""
    },
    [],
    [
      "artifact_identity",
      "visual_review",
      "text_review"
    ]
  ],
  [
    "no receipt",
    null,
    [],
    [
      "receipt_missing"
    ]
  ]
];
function fixture(patch, remove) {
  if (patch === null) return null;
  const receipt = { ...base, ...patch };
  for (const field of ['visual','textual']) {
    if (patch[field] && typeof patch[field] === 'object') receipt[field] = { ...base[field], ...patch[field] };
  }
  for (const field of remove) delete receipt[field];
  return receipt;
}
for (const [name, patch, remove, gaps] of cases) {
  test(name, () => assert.deepEqual(evaluateArtifactReview(fixture(patch, remove)), {
    status: gaps.length ? 'review_pending' : 'ready_for_owner_review', gaps
  }));
}
test('midnight label', () => assert.equal(utcReceiptLabel('2026-12-25T00:05:00Z'), '2026-12-25 12:05 AM UTC'));
test('noon label', () => assert.equal(utcReceiptLabel('2026-12-25T12:00:00Z'), '2026-12-25 12:00 PM UTC'));
test('afternoon label', () => assert.equal(utcReceiptLabel('2026-12-25T17:45:00Z'), '2026-12-25 05:45 PM UTC'));
test('unsupported offset stays unknown', () => assert.equal(utcReceiptLabel('2026-12-25T13:00:00-08:00'), null));
