// 
// POW
// 
export class PowFormulaEngine {
  static holidays = []; 
//   add holidays here

  static isWeekend(date) {
    return date.getDay() === 0 || date.getDay() === 6;
  }

  static isHoliday(date) {
    return this.holidays.some(h => new Date(h).toDateString() === date.toDateString());
  }

  static calcNetworkDays(start, end) {
    if (!start || !end) return null;
    const oneDay = 24 * 60 * 60 * 1000;
    let days = 0;
    for (let d = new Date(start); d <= end; d = new Date(d.getTime() + oneDay)) {
      if (!this.isWeekend(d) && !this.isHoliday(d)) days++;
    }
    return days;
  }

  static computePOWFields(f) {
    const assign = f.adjustedAssignedDate || f.dateAssigned;
    const finish = f.adjustedCompletionDate || f.targetCompletionDate;
    const L = this.calcNetworkDays(assign ? new Date(assign) : null, finish ? new Date(finish) : null);

    const today = new Date();
    const elapsed = L != null ? this.calcNetworkDays(assign ? new Date(assign) : null, finish ? new Date(Math.min(new Date(finish), today)) : today) : null;
    const remaining = (L != null && elapsed != null) ? L - elapsed : null;
    const overdue = (remaining != null) ? Math.max(0, elapsed - L) : null;

    const R = this.calcNetworkDays(f.initialSubmissionDate ? new Date(f.initialSubmissionDate) : null, f.initialReturnDate ? new Date(f.initialReturnDate) : null);
    const U = this.calcNetworkDays(f.revisedSubmissionDate ? new Date(f.revisedSubmissionDate) : null, f.revisedReturnDate ? new Date(f.revisedReturnDate) : null);
    const X = this.calcNetworkDays(f.additionalRevisedSubmissionDate ? new Date(f.additionalRevisedSubmissionDate) : null, f.additionalRevisedReturnDate ? new Date(f.additionalRevisedReturnDate) : null);
    const AA = this.calcNetworkDays(f.finalSubmissionDate ? new Date(f.finalSubmissionDate) : null, f.finalReturnDate ? new Date(f.finalReturnDate) : null);

    const base = f.finalSubmissionDate || f.additionalRevisedSubmissionDate || f.revisedSubmissionDate || f.initialSubmissionDate;
    const AC = f.actualApprovalDate && base ? this.calcNetworkDays(new Date(base), new Date(f.actualApprovalDate)) : 0;
    const AD = [R, U, X, AA, AC].reduce((sum, val) => sum + (val || 0), 0);

    const AJ = (assign && L != null && f.dateOnHoldActivated && f.dateOnHoldDeactivated)
      ? new Date(new Date(assign).getTime() + (L + this.calcNetworkDays(new Date(f.dateOnHoldActivated), new Date(f.dateOnHoldDeactivated)) - 1) * 86400000)
      : null;

    const AK = AJ ? AJ.toISOString().slice(0, 10) : finish;
    const AL = (L != null && remaining != null && L !== 0)
      ? `${Math.min(100, Math.max(0, Math.round(((L - remaining) / L) * 100 * 100) / 100))}%`
      : "0%";

    return {
      powDurationDays: L?.toString() || "",
      powRemainingDays: remaining?.toString() || "",
      powElapsedDays: elapsed?.toString() || "",
      powOverdueDays: overdue?.toString() || "",
      initialDurationDays: R?.toString() || "",
      revisedDurationDays: U?.toString() || "",
      additionalRevisedDurationDays: X?.toString() || "",
      finalSubmissionDurationDays: AA?.toString() || "",
      approvalProcessDuration: AC?.toString() || "",
      powProcessesActualDuration: AD?.toString() || "",
      newDate: AJ ? AJ.toISOString().slice(0, 10) : "",
      reflectToK11: AK || "",
      powWorkProgress: AL || ""
    };
  }
}
// 
// BIDDING
// 
export class BiddingFormulaEngine {
  static calcDays(start, end) {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    return Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
  }

  static computeBiddingFields(f) {
    const N = (f.officeFeedbackDate && f.dateIndorsedToOfficeBarangay)
      ? this.calcDays(f.dateIndorsedToOfficeBarangay, f.officeFeedbackDate)
      : 0;

    const R = (f.noaTwgRequirementsReceiveDate &&
              (f.dateIndorsedToBacCityHall || f.dateIndorsedToBacBarangay))
      ? this.calcDays(f.dateIndorsedToBacCityHall || f.dateIndorsedToBacBarangay, f.noaTwgRequirementsReceiveDate)
      : 0;

    const T = (f.dateOfNoticeToProceed && f.noaTwgRequirementsReceiveDate)
      ? this.calcDays(f.noaTwgRequirementsReceiveDate, f.dateOfNoticeToProceed)
      : 0;

    const U = (f.dateOfNoticeToProceed && f.projectDurationAsPerPow)
      ? f.dateOfNoticeToProceed
      : "";

    const V = (f.dateOfNoticeToProceed && f.projectDurationAsPerPow)
      ? new Date(new Date(f.dateOfNoticeToProceed).getTime() + parseInt(f.projectDurationAsPerPow) * 86400000).toISOString().slice(0, 10)
      : "";

    return {
      feedbackDuration: N.toString(),
      bacProcessesDuration: R.toString(),
      ntpProcessesDuration: T.toString(),
      startDate: U,
      endDate: V
    };
  }
}
