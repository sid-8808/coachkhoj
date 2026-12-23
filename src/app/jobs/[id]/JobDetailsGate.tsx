"use client";

import { Suspense } from "react";
import { payLabel } from "@/lib/orgs";
import { getJobDetails, type JobDetails } from "../actions";
import { CoachGate } from "../CoachGate";
import { ApplyBox } from "./ApplyBox";

export function JobDetailsGate({ jobId, orgName }: { jobId: string; orgName: string }) {
  return (
    <Suspense fallback={null}>
      <CoachGate<Extract<JobDetails, { status: "ok" }>>
        label="View pay, details and apply (coaches only)"
        load={() => getJobDetails(jobId)}
        next={`/jobs/${jobId}?open=${jobId}`}
        autoKey={jobId}
        render={(d) => (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div>
              <p className="text-sm text-muted">Pay</p>
              <p className="font-semibold">{payLabel(d.pay_min, d.pay_max, d.pay_unit)}</p>
              <div className="mt-6 whitespace-pre-line text-ink/85">{d.description}</div>
            </div>
            <ApplyBox jobId={jobId} orgName={orgName} />
          </div>
        )}
      />
    </Suspense>
  );
}
