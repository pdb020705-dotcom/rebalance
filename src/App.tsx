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


function App() {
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

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">

      <h1 className="mb-10 text-5xl font-bold text-emerald-400">
        rebalance.
      </h1>

      <div className="mb-6 w-full max-w-lg">
        <TaskInput onSubmit={addTask}/>
      </div>

      <div className="mb-6 w-full max-w-lg">
        <CapacityCheckIn
          capacity={capacity}
          onChange={setCapacity}
        />
      </div>

      <div className="mb-6 w-full max-w-lg rounded-2xl bg-slate-800 p-5">
        <div className="flex justify-between text-sm text-slate-400">
          <span>Estimated session time remaining</span>
          <span>{remainingMinutes} minutes</span>
        </div>

        <div className="mt-3 h-2 rounded-full bg-slate-700">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{
              width:  `${remainingMinutes / capacity.availableMinutes * 100}%`
            }}    
          />
        </div>

        <button
          onClick={startNewSession}
          className="mt-3 text-sm text-slate-400 hover:text-white"
        >
          Start a new session
        </button>
      </div>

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
        <p className="mb-3 max-w-lg text-sm text-amber-400">
          This step may be more than you feel ready to take on.
          Consider breaking it down further.
        </p>
      )}
      {remainingMinutes === 0 && 
       !continueBeyondBudget &&
       currentTask ? (
        <div className="w-full max-w-lg rounded-2xl bg-slate-800 p-8">
          <h2 className="text-xl font-semibold text-emerald-400">
            You've made progress today!
          </h2>

          <p className="mt-3 text-slate-400">
            Your planned session is complete.
            Your remaining assignments will be here
            when you're ready.
          </p>

          <button
            onClick={startNewSession}
            className="mt-5 w-full rounded-xl bg-emerald-600 p-3"
          >
            Start another session
          </button>
          <button
            onClick={() => setContinueBeyondBudget(true)}
            className="mt-3 w-full rounded-xl border
                       border-slate-600 p-3 text-slate-300
                       hover:bg-slate-700" 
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
          <p className="text-xl text-emerald-400">
            All tasks completed. Well done!
          </p>
        )}
        {currentTask && alternativeRecommendation && (
          <button
            onClick={() => 
              setActiveTaskId(
                alternativeRecommendation.task.id
              )
            }
            className="mt-3 text-sm text-slate-400 hover:text-white"
          >
              Switch assignment
          </button>
        )}
        {lastCompletedStep && (
          <button
              onClick={undoCompletion}
              className="mt-3 text-sm text-slate-400 hover:text-emerald-400"
          >
              Undo last completion
          </button>
        )}
      <div className="mt-6 w-full max-w-lg">
        <button
          onClick={() => setShowWorkload(!showWorkload)}
          className="w-full rounded-xl bg-slate-800 p-3 text-slate-300 hover:bg-slate-700"
        >
            {showWorkload
              ? "Hide workload"
              : "View assignments"}
        </button>

        {showWorkload && (
          <div className="mt-3">
            <TaskList 
              tasks={tasks}
              onSelectTask={selectTask}
              onStepChange={(taskId, stepId, completed) => {
                if (completed) {
                  completeStep(taskId, stepId);
                } else {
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
    </main>
  );
}

export default App;