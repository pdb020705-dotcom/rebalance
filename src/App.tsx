import { use, useState } from "react";
import { mockTasks } from "./data/mockTasks";
import { createTask, rebalanceStep } from "./services/taskService";
import type { Capacity } from "./types/capacity";
import { recommendedNextStep } from "./algorithms/recommendNextStep";
import CapacityCheckIn from "./components/CapacityCheckIn";
import TaskInput from "./components/TaskInput";
import FocusCard from "./components/FocusCard";
import TaskList from "./components/TaskList";
import type { Task } from "./types/task";

function App() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [lastCompletedStep, setLastCompletedStep] =
    useState<{
      taskId: string;
      stepId: string;
    } | null>(null);
  const [capacity, setCapacity] = useState<Capacity>({
    energy: "medium",
    availableMinutes: 30
  });
  const [activeTaskId, setActiveTaskId] =
    useState<string | null>(null);
  const [showWorkload, setShowWorkload] =
    useState(false);
  


  const activeTask = tasks.find(
    (task) =>
      task.id === activeTaskId &&
      task.steps.some((step) => !step.completed)
  );

  const recommendation = recommendedNextStep(
    activeTask ? [activeTask] : tasks,
    capacity
  );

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

  function undoCompletion() {
    if (!lastCompletedStep) return;

    setStepCompletion(
      lastCompletedStep.taskId,
      lastCompletedStep.stepId,
      false
    );

    setActiveTaskId(lastCompletedStep.taskId)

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

      {recommendation && !recommendation.fitsCapacity && (
        <p className="mb-3 max-w-lg text-sm text-amber-400">
          This step may be more than you feel ready to take on.
          Consider breaking it down further.
        </p>
      )}

      {currentTask && currentStep ? (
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
              onSelectTask={(taskId) => {
                setActiveTaskId(taskId);
                setShowWorkload(false);
              }}
              onStepChange={(taskId, stepId, completed) => {
                if (completed) {
                  completeStep(taskId, stepId);
                } else {
                  setStepCompletion(taskId, stepId, false);
                  setLastCompletedStep(null);
                }
              }}
            />
          </div>
        )}
      </div>
    </main>
  );
}

export default App;