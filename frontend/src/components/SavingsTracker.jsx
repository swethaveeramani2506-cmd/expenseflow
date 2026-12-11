import { useState } from "react";
import { formatMoney } from "../constants";

function GoalSetupForm({ savings, currency, onUpdateGoal, onNotify }) {
  const [goalName, setGoalName] = useState(savings.goalName);
  const [goalTarget, setGoalTarget] = useState(String(savings.target));

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    const targetNum = Number(goalTarget);
    if (!goalName.trim() || !targetNum || targetNum < 1) {
      onNotify("Please enter a valid goal name and target amount.");
      return;
    }
    onUpdateGoal({ goalName, target: targetNum });
    onNotify("Savings goal updated!");
  };

  return (
    <form className="stacked-form" onSubmit={handleGoalSubmit}>
      <div className="form-group">
        <label htmlFor="goalName">Goal Name</label>
        <input
          type="text"
          id="goalName"
          required
          maxLength={50}
          placeholder="e.g. Emergency Fund, New Laptop"
          value={goalName}
          onChange={(e) => setGoalName(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="goalTarget">Target Amount ({currency})</label>
        <input
          type="number"
          id="goalTarget"
          min="1"
          step="0.01"
          required
          placeholder="e.g. 2000.00"
          value={goalTarget}
          onChange={(e) => setGoalTarget(e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-primary">
        Save Goal
      </button>
    </form>
  );
}

export default function SavingsTracker({
  savings,
  currency,
  onUpdateGoal,
  onAddContribution,
  onNotify,
}) {
  const [contribution, setContribution] = useState("");

  const handleContributionSubmit = (e) => {
    e.preventDefault();
    const addNum = Number(contribution);
    if (!addNum || addNum <= 0) {
      onNotify("Please enter a positive contribution amount.");
      return;
    }
    onAddContribution(addNum);
    onNotify(`Added ${formatMoney(addNum, currency)} to savings!`);
    setContribution("");
  };

  const remaining = Math.max(0, savings.target - savings.saved);
  const pct =
    savings.target > 0
      ? Math.min(100, Math.round((savings.saved / savings.target) * 100))
      : 0;

  return (
    <section className="view-section active">
      <div className="dashboard-grid">
        <article className="panel">
          <div className="panel-header">
            <h3>Savings Goal Setup</h3>
            <span className="badge badge-savings">Goal</span>
          </div>

          <GoalSetupForm
            key={`${savings.goalName}-${savings.target}`}
            savings={savings}
            currency={currency}
            onUpdateGoal={onUpdateGoal}
            onNotify={onNotify}
          />

          <hr className="divider" />

          <h4>Log Savings Contribution</h4>
          <form className="inline-form spread" onSubmit={handleContributionSubmit}>
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              placeholder="Amount to add"
              aria-label="Savings contribution amount"
              value={contribution}
              onChange={(e) => setContribution(e.target.value)}
            />
            <button type="submit" className="btn btn-income">
              Add to Savings
            </button>
          </form>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h3>Progress Monitor</h3>
            <span className="pill">{savings.goalName}</span>
          </div>

          <div className="savings-stats">
            <div>
              <span className="muted">Saved So Far</span>
              <div className="big-number">
                {formatMoney(savings.saved, currency)}
              </div>
            </div>
            <div>
              <span className="muted">Target Goal</span>
              <div className="big-number">
                {formatMoney(savings.target, currency)}
              </div>
            </div>
            <div>
              <span className="muted">Remaining</span>
              <div className="big-number">
                {formatMoney(remaining, currency)}
              </div>
            </div>
          </div>

          <div className="progress-track large">
            <div
              className="progress-fill savings-fill"
              style={{ width: `${pct}%` }}
            />
          </div>

          {remaining === 0 ? (
            <p className="goal-achieved">
              Goal achieved! You&apos;ve reached your &quot;{savings.goalName}&quot; target.
            </p>
          ) : (
            <p className="muted">
              {pct}% achieved — {formatMoney(remaining, currency)} remaining to
              reach &quot;{savings.goalName}&quot;.
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
