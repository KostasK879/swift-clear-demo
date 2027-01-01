import { NextResponse } from 'next/server'
import { JOB_TYPE_LABELS } from '@/lib/jobs'
import { listOwnerNotices, ownerNumberHint } from '@/lib/owner-notify'
import { JOB_TYPES } from '@/types'

export const dynamic = 'force-dynamic'

/** Admin only (see middleware). Recent owner texts plus the heating job types Ellie books. */
export async function GET() {
  return NextResponse.json({
    notices: listOwnerNotices(),
    ownerNumberSet: Boolean(process.env.OWNER_SMS_NUMBER?.trim()),
    ownerNumberHint: ownerNumberHint(),
    jobTypes: JOB_TYPES.map((id) => ({ id, label: JOB_TYPE_LABELS[id] })),
  })
}
