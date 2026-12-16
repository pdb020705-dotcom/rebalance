import { useState } from "react";
import { mockTasks } from "./data/mockTasks";
import { getNextStep } from "./algorithms/getNextStep";
import { createTask } from "./services/taskService";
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

  const currentTask = tasks.find(
    (task) => getNextStep(task) !== undefined
  );

  const currentStep = currentTask ? getNextStep(currentTask) : undefined;

  function completeStep(taskId: string, stepId: string) {
    setStepCompletion(taskId, stepId, true);

    setLastCompletedStep({
      taskId,
      stepId
    });
  }

  async function addTask(description: string): Promise<void> {
    const newTask = await createTask(description);

    setTasks((previousTasks) => [
      ...previousTasks,
      newTask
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

    setLastCompletedStep(null);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">

      <h1 className="mb-10 text-5xl font-bold text-emerald-400">
        rebalance.
      </h1>

      <div className="mb-6 w-full max-w-lg">
        <TaskInput onSubmit={addTask}/>
      </div>

      {currentTask && currentStep ? (
        <FocusCard
          taskTitle={currentTask.title}
          step={currentStep}
          onComplete={() =>
            completeStep(currentTask.id, currentStep.id)
          }
          />
        ) : (
          <p className="text-xl text-emerald-400">
            All tasks completed. Well done!
          </p>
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
        <TaskList 
          tasks={tasks}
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
    </main>
  );
}

export default App;