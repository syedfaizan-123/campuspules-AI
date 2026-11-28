"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, LockKeyhole, Send, UserRoundCheck, XCircle } from "lucide-react";
import type { IssueCategory, IssueStatus, Priority } from "@prisma/client";

import {
  addInternalNoteAction,
  assignIssueAction,
  decideIssueAction,
  reviewIssueAction,
  updateIssueFieldsAction,
  type ActionState,
} from "@/app/actions/issues";
import { Button } from "@/components/ui/button";
import { ISSUE_CATEGORIES, PRIORITIES, categoryLabel, priorityLabel } from "@/lib/domain";

const fieldClass =
  "h-11 w-full rounded-[4px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 focus:border-forest focus:ring-2 focus:ring-pulse/30";
const areaClass =
  "w-full rounded-[4px] border border-line bg-paper px-3 py-2.5 text-sm leading-relaxed text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss";

function Feedback({ state }: { state: ActionState }) {
  if (!state.error && !state.success) return null;
  const error = Boolean(state.error);
  return (
    <p
      role={error ? "alert" : "status"}
      className={`mt-2 flex items-start gap-2 rounded-[4px] border px-3 py-2 text-[12px] ${
        error
          ? "border-alert/40 bg-alert/10 text-[#963a33]"
          : "border-forest/30 bg-sage/40 text-forest"
      }`}
    >
      {error ? (
        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      ) : (
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      )}
      {state.error ?? state.success}
    </p>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 p-4 sm:p-5">
      <div>
        <h3 className="text-[13px] font-semibold tracking-tight text-forest">{title}</h3>
        {description ? <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function AdminIssueActions({
  issueId,
  status,
  category,
  priority,
  departmentId,
  departments,
  staff,
}: {
  issueId: string;
  status: IssueStatus;
  category: IssueCategory;
  priority: Priority;
  departmentId: string | null;
  departments: { id: string; name: string }[];
  staff: { id: string; name: string; departmentId: string | null }[];
}) {
  const [reviewState, reviewAction, reviewPending] = useActionState<ActionState, FormData>(
    reviewIssueAction,
    {},
  );
  const [decisionState, decisionAction, decisionPending] = useActionState<ActionState, FormData>(
    decideIssueAction,
    {},
  );
  const [fieldsState, fieldsAction, fieldsPending] = useActionState<ActionState, FormData>(
    updateIssueFieldsAction,
    {},
  );
  const [assignState, assignAction, assignPending] = useActionState<ActionState, FormData>(
    assignIssueAction,
    {},
  );
  const [noteState, noteAction, notePending] = useActionState<ActionState, FormData>(
    addInternalNoteAction,
    {},
  );

  const [selectedDepartment, setSelectedDepartment] = useState(departmentId ?? "");
  const departmentStaff = staff.filter((member) => member.departmentId === selectedDepartment);
  const closed = status === "RESOLVED" || status === "REJECTED";

  return (
    <div className="divide-y divide-line">
      {status === "REPORTED" ? (
        <Section
          title="Start review"
          description="Mark the report as being checked. You can still approve or reject it next."
        >
          <form action={reviewAction} className="space-y-2">
            <input type="hidden" name="issueId" value={issueId} />
            <label htmlFor="review-note" className={labelClass}>
              Review note (optional)
            </label>
            <textarea
              id="review-note"
              name="note"
              rows={2}
              maxLength={600}
              placeholder="What are you checking?"
              className={areaClass}
            />
            <Button type="submit" size="sm" variant="secondary" disabled={reviewPending}>
              {reviewPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              Move to review
            </Button>
          </form>
          <Feedback state={reviewState} />
        </Section>
      ) : null}

      {status === "REPORTED" || status === "UNDER_REVIEW" ? (
        <Section
          title="Decision"
          description="Approve the report for maintenance, or reject it with a clear reason for the student."
        >
          <form action={decisionAction} className="space-y-2">
            <input type="hidden" name="issueId" value={issueId} />
            <label htmlFor="decision-reason" className={labelClass}>
              Reason or note
            </label>
            <textarea
              id="decision-reason"
              name="reason"
              rows={3}
              maxLength={600}
              placeholder="Required when rejecting. Optional context when approving."
              className={areaClass}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                name="decision"
                value="approve"
                size="sm"
                disabled={decisionPending}
              >
                {decisionPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                )}
                Approve
              </Button>
              <Button
                type="submit"
                name="decision"
                value="reject"
                size="sm"
                variant="danger"
                disabled={decisionPending}
              >
                <XCircle className="h-4 w-4" aria-hidden />
                Reject
              </Button>
            </div>
          </form>
          <Feedback state={decisionState} />
        </Section>
      ) : null}

      {status === "APPROVED" ? (
        <Section
          title="Assign a team"
          description="Pick the department and one of its active staff members. The student and staff member are notified."
        >
          <form action={assignAction} className="space-y-2.5">
            <input type="hidden" name="issueId" value={issueId} />
            <div>
              <label htmlFor="assign-department" className={labelClass}>
                Department
              </label>
              <select
                id="assign-department"
                name="departmentId"
                required
                value={selectedDepartment}
                onChange={(event) => setSelectedDepartment(event.target.value)}
                className={fieldClass}
              >
                <option value="" disabled>
                  Choose a department
                </option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="assign-staff" className={labelClass}>
                Staff member
              </label>
              <select
                id="assign-staff"
                name="staffId"
                required
                defaultValue=""
                disabled={!selectedDepartment}
                className={fieldClass}
              >
                <option value="" disabled>
                  {selectedDepartment ? "Choose a staff member" : "Choose a department first"}
                </option>
                {departmentStaff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
              {selectedDepartment && departmentStaff.length === 0 ? (
                <p className="mt-1 text-[11px] text-[#963a33]">
                  No active staff in this department.
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor="assign-due" className={labelClass}>
                Due date (optional)
              </label>
              <input id="assign-due" name="dueDate" type="date" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="assign-note" className={labelClass}>
                Assignment note (optional)
              </label>
              <textarea
                id="assign-note"
                name="note"
                rows={2}
                maxLength={600}
                placeholder="Access instructions, parts needed, or anything the team should know."
                className={areaClass}
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={assignPending || departmentStaff.length === 0}
            >
              {assignPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <UserRoundCheck className="h-4 w-4" aria-hidden />
              )}
              Assign task
            </Button>
          </form>
          <Feedback state={assignState} />
        </Section>
      ) : null}

      {!closed ? (
        <Section
          title="Triage details"
          description="Adjust the category, priority and owning department. This is logged in the timeline."
        >
          <form action={fieldsAction} className="space-y-2.5">
            <input type="hidden" name="issueId" value={issueId} />
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="triage-category" className={labelClass}>
                  Category
                </label>
                <select
                  id="triage-category"
                  name="category"
                  defaultValue={category}
                  className={fieldClass}
                >
                  {ISSUE_CATEGORIES.map((value) => (
                    <option key={value} value={value}>
                      {categoryLabel(value)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="triage-priority" className={labelClass}>
                  Priority
                </label>
                <select
                  id="triage-priority"
                  name="priority"
                  defaultValue={priority}
                  className={fieldClass}
                >
                  {PRIORITIES.map((value) => (
                    <option key={value} value={value}>
                      {priorityLabel(value)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="triage-department" className={labelClass}>
                Department
              </label>
              <select
                id="triage-department"
                name="departmentId"
                defaultValue={departmentId ?? ""}
                className={fieldClass}
              >
                <option value="">Not assigned yet</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="triage-note" className={labelClass}>
                Internal note (optional)
              </label>
              <textarea
                id="triage-note"
                name="note"
                rows={2}
                maxLength={600}
                placeholder="Why are you changing these details?"
                className={areaClass}
              />
            </div>
            <Button type="submit" size="sm" variant="secondary" disabled={fieldsPending}>
              {fieldsPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              Save triage
            </Button>
          </form>
          <Feedback state={fieldsState} />
        </Section>
      ) : null}

      <Section title="Internal note" description="Only administrators can see these notes.">
        <form action={noteAction} className="space-y-2">
          <input type="hidden" name="issueId" value={issueId} />
          <label htmlFor="internal-note" className="sr-only">
            Internal note
          </label>
          <textarea
            id="internal-note"
            name="note"
            rows={2}
            maxLength={600}
            placeholder="Add context for other administrators."
            className={areaClass}
          />
          <Button type="submit" size="sm" variant="secondary" disabled={notePending}>
            {notePending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Send className="h-4 w-4" aria-hidden />
            )}
            Add internal note
          </Button>
          <p className="flex items-center gap-1.5 text-[10px] text-moss">
            <LockKeyhole className="h-3 w-3" aria-hidden />
            Hidden from students and maintenance staff
          </p>
        </form>
        <Feedback state={noteState} />
      </Section>
    </div>
  );
}
