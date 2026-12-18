import { useEffect, useState } from "react";
import { createTask, rebalanceStep } from "./services/taskService";
import type { Capacity } from "./types/capacity";
import { recommendedNextStep } from "./algorithms/recommendNextStep";
import { getWorkloadAlerts } from "./algorithms/getWorkloadAlerts";
import { saveTasks, loadTasks, saveCapacity, loadCapacity, loadActiveTask, saveActiveTask } from "./services/storageService";
import CapacityCheckIn from "./components/CapacityCheckIn";
import TaskInput from "./components/TaskInput";
import FocusCard from "./components/FocusCard";
import TaskList from "./components/TaskList";
import type { Task } from "./types/task";
import RecoveryCard from "./components/RecoveryCard";
import { Check } from "lucide-react";
import BrandMark from "./components/BrandMark";
import AppearanceSettings from "./components/AppearanceSettings";


function App() {
  const [completionFeedback, setCompletionFeedback] = useState<{ stepId: string } | null>(null);
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [lastCompletedStep, setLastCompletedStep] =
    useState<{
      taskId: string;
      stepId: string;
    } | null>(null);
  const [capacity, setCapacity] =
    useState<Capacity>(loadCapacity);
  const [activeTaskId, setActiveTaskId] =
    useState<string | null>(loadActiveTask);
  const [showWorkload, setShowWorkload] =
    useState(false);
  const [sessionWork, setSessionWork] =
    useState<Record<string, number>>({});
  const [now, setNow] =
    useState(Date.now);
  const [continueBeyondBudget, setContinueBeyondBudget] =
    useState(false);


  useEffect(() => {
    if (!completionFeedback) return;
    const timer = window.setTimeout(() => setCompletionFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [completionFeedback]);

  useEffect(() => {
    saveActiveTask(activeTaskId);
  }, [activeTaskId]);
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks])
  useEffect(() => {
    saveCapacity(capacity);
  }, [capacity])
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => window.clearInterval(interval);
  }, []);



  const activeTask = tasks.find(
    (task) =>
      task.id === activeTaskId &&
      task.steps.some((step) => !step.completed)
  );

  const usedMinutes = Object.values(sessionWork).reduce(
    (total, minutes) => total + minutes,
    0
  );

  const remainingMinutes = Math.max(
    0,
    capacity.availableMinutes - usedMinutes
  );

  const effectiveCapacity: Capacity = {
    ...capacity,
    availableMinutes: remainingMinutes
  };

  const recommendation = recommendedNextStep(
    activeTask ? [activeTask] : tasks,
    effectiveCapacity,
    now
  );

  const workloadAlerts = getWorkloadAlerts(tasks, now);
  const workloadAlert =
    workloadAlerts.find(alert => alert.kind === "at-risk") ??
    workloadAlerts.find(alert => alert.kind === "overdue") ??
    workloadAlerts[0];

  const currentTask = recommendation?.task;
  const alternativeRecommendation = recommendedNextStep(
    tasks.filter((task => task.id !== currentTask?.id)),
    capacity
  )
  const currentStep = recommendation?.step;



  function completeStep(taskId: string, stepId: string) {
    setStepCompletion(taskId, stepId, true);
    setCompletionFeedback({ stepId });

    setLastCompletedStep({
      taskId,
      stepId
    });
  }

  function removeSessionStep(stepId: string) {
    setSessionWork((previous) => {
      const updated = { ...previous };
      delete updated[stepId];
      return updated;
    });
  }

  async function addTask(
    description: string,
    deadline?: string
  ): Promise<void> {
    const newTask = await createTask(description);

    const task = deadline
      ? { ...newTask, deadline }
      : newTask;

    setTasks((previousTasks) => [
      ...previousTasks,
      task
    ]);
  }

  function setStepCompletion(
    taskId: string,
    stepId: string,
    completed: boolean
  ) {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId
          ? {
            ...task,
            steps: task.steps.map((step) =>
              step.id === stepId
                ? { ...step, completed }
                : step
              )
          }
          : task
      )
    );
  }

  function selectTask(taskId: string) {
    setActiveTaskId(taskId);
    setShowWorkload(false);

    if (remainingMinutes === 0) {
      setContinueBeyondBudget(true);
    }
  }

  function startNewSession() {
    setSessionWork({});
    setContinueBeyondBudget(false);
  }

  function undoCompletion() {
    if (!lastCompletedStep) return;
    setCompletionFeedback(null);

    setStepCompletion(
      lastCompletedStep.taskId,
      lastCompletedStep.stepId,
      false
    );

    setActiveTaskId(lastCompletedStep.taskId);

    removeSessionStep(lastCompletedStep.stepId);

    setLastCompletedStep(null);
  }

  async function handleRebalance(
    taskId: string,
    stepId: string
  ): Promise<void>{
    const task = tasks.find((t) => t.id === taskId);
    const step = task?.steps.find((s) => s.id === stepId);

    if (!task || !step || step.completed) {
      return;
    }

    const smallerSteps = await rebalanceStep(
      task.description,
      step
    );

    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId
          ? {
            ...task,
            steps: task.steps.flatMap((step) =>
              step.id === stepId && !step.completed
                ? smallerSteps
                : [step]
              )
          }
          : task
        )
    );
  }

  const sessionProgress = Number.isFinite(capacity.availableMinutes) && capacity.availableMinutes > 0
    ? Math.min(100, Math.max(0, remainingMinutes / capacity.availableMinutes * 100))
    : 0;

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1 className="wordmark"><BrandMark /><span>rebalance.</span></h1>
        <AppearanceSettings />
      </header>
      <div className={`dashboard-grid ${tasks.length === 0 ? "is-empty" : ""}`}>
      <section className="focus-area" aria-label="Current action">
      {workloadAlert && (
        <RecoveryCard
          task={workloadAlert.task}
          kind={workloadAlert.kind}
          requiredMinutes={workloadAlert.requiredMinutes}
          minutesUntilDeadline={workloadAlert.minutesUntilDeadline}
          onFocus={() => selectTask(workloadAlert.task.id)}
          onReview={() => setShowWorkload(true)}
        />
      )}

      {recommendation &&
       remainingMinutes > 0 &&
       !recommendation.fitsCapacity && (
        <p className="mb-3 text-sm text-warning">
          This step exceeds your suggested step size or remaining session time.
          You can break it down further.
        </p>
      )}
      {remainingMinutes === 0 && continueBeyondBudget && currentTask && (
        <p className="mb-3 text-sm text-muted" role="status">Continuing beyond your planned session time.</p>
      )}
      {remainingMinutes === 0 &&
       !continueBeyondBudget &&
       currentTask ? (
        <div className="card focus-card">
          <h2 className="text-xl font-semibold text-brand">
            You've made progress today!
          </h2>

          <p className="mt-3 text-muted">
            Your planned session is complete.
            Your remaining assignments will be here
            when you're ready.
          </p>

          <button
            onClick={startNewSession}
            className="mt-5 w-full rounded-xl bg-accent text-accent-text p-3"
          >
            Start another session
          </button>
          <button
            onClick={() => setContinueBeyondBudget(true)}
            className="mt-3 w-full rounded-xl border
                       border-default p-3 text-foreground
                       hover:bg-track"
          >
            Continue anyway
          </button>
        </div>
      ) : currentTask && currentStep ? (
        <FocusCard
          key={currentStep.id}
          taskTitle={currentTask.title}
          step={currentStep}
          onComplete={() => {
            const hasRemainingSteps = currentTask.steps.some(
              (step) =>
                !step.completed &&
                step.id !== currentStep.id
            );

            setActiveTaskId(
              hasRemainingSteps ? currentTask.id : null
            );

            setSessionWork((previous) => ({
              ...previous,
              [currentStep.id]: currentStep.estimatedMinutes
            }))

            completeStep(currentTask.id, currentStep.id);
          }}
          onRebalance={() => {
            setActiveTaskId(currentTask.id);

            return handleRebalance(
              currentTask.id,
              currentStep.id
            )
          }}
        />
        ) : (
          <div className="card focus-card">
            <h2 className="text-2xl font-semibold text-brand">
              {tasks.length === 0 ? "What would you like to get started on?" : "All assignments completed. Well done!"}
            </h2>
            <p className="mt-3 text-muted">
              {tasks.length === 0 ? "Add an assignment and we’ll help you find a manageable first step." : "You can review your progress or add another assignment when you’re ready."}
            </p>
            <a className="button-secondary mt-5" href="#task-description">{tasks.length === 0 ? "Add your first assignment" : "Add an assignment"}</a>
          </div>
        )}
        <div role="status" aria-live="polite" aria-atomic="true" className="completion-feedback">
          {completionFeedback && <span key={completionFeedback.stepId} className="completion-message"><Check size={18} aria-hidden="true" />Step completed.</span>}
        </div>
        {currentTask && alternativeRecommendation && (
          <button
            onClick={() => selectTask(alternativeRecommendation.task.id)}
            className="mt-3 text-sm text-muted hover:text-foreground"
          >
              Switch assignment
          </button>
        )}
        {lastCompletedStep && (
          <button
              onClick={undoCompletion}
              className="mt-3 text-sm text-muted hover:text-brand"
          >
              Undo last completion
          </button>
        )}
      <div className="mt-6 w-full">
        <button
          aria-expanded={showWorkload}
          aria-controls="workload"
          onClick={() => setShowWorkload(!showWorkload)}
          className="w-full rounded-xl bg-surface p-3 text-foreground hover:bg-track"
        >
            {showWorkload
              ? "Hide workload"
              : "View assignments"}
        </button>

        {showWorkload && (
          <div className="mt-3 workload-reveal" id="workload">
            <TaskList
              tasks={tasks}
              onSelectTask={selectTask}
              onStepChange={(taskId, stepId, completed) => {
                if (completed) {
                  completeStep(taskId, stepId);
                } else {
                  setCompletionFeedback(null);
                  setStepCompletion(taskId, stepId, false);
                  removeSessionStep(stepId);
                  setLastCompletedStep(null);
                }
              }}
              onDeadlineChange={(taskId, deadline) => {
                setTasks((previousTasks) =>
                  previousTasks.map((task) =>
                    task.id === taskId
                    ? { ...task, deadline }
                    : task
                  )
                );
              }}
            />
          </div>
        )}
      </div>
      </section>
      <section className="controls-area" aria-label="Check-in and assignment entry">

      <div className="capacity-panel">
        <CapacityCheckIn
          capacity={capacity}
          onChange={setCapacity}
        />
      </div>

      <div className="card session-panel">
        <div className="flex justify-between text-sm text-muted">
          <span>Estimated session time remaining</span>
          <span>{remainingMinutes} {remainingMinutes === 1 ? "minute" : "minutes"}</span>
        </div>

        <div className="mt-3 h-2 rounded-full bg-track" role="progressbar" aria-label="Estimated session time remaining" aria-valuemin={0} aria-valuemax={100} aria-valuenow={sessionProgress}>
          <div
            className="h-full rounded-full bg-accent text-accent-text transition-all"
            style={{
              width: `${sessionProgress}%`
            }}
          />
        </div>

        <button
          onClick={startNewSession}
          className="mt-3 text-sm text-muted hover:text-foreground"
        >
          Start a new session
        </button>
      </div>

      <div className="input-panel" id="assignment-entry">
        <TaskInput onSubmit={addTask}/>
      </div>
      </section>
      </div>
    </main>
  );
}

export default App;
