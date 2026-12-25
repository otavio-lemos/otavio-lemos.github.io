(() => {
  const stepDelay = 1050;

  function initializeFlowDemo(root) {
    const steps = [...root.querySelectorAll("[data-flow-step]")];
    const startButton = root.querySelector("[data-flow-start]");
    const resetButton = root.querySelector("[data-flow-reset]");
    const controls = root.querySelector("[data-flow-controls]");
    const status = root.querySelector("[data-flow-status]");

    if (steps.length === 0 || !startButton || !resetButton || !controls || !status) {
      throw new Error("A demonstração de fluxo está sem os elementos necessários.");
    }

    let timer;

    function clearTimer() {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
    }

    function setStep(index) {
      steps.forEach((step, stepIndex) => {
        step.classList.toggle("is-complete", stepIndex < index);
        step.classList.toggle("is-active", stepIndex === index);
        if (stepIndex === index) {
          step.setAttribute("aria-current", "step");
        } else {
          step.removeAttribute("aria-current");
        }
      });
      status.textContent = `Etapa ${index + 1} de ${steps.length}.`;
    }

    function finishWithoutMotion() {
      steps.forEach((step) => {
        step.classList.add("is-complete");
        step.classList.remove("is-active");
        step.removeAttribute("aria-current");
      });
      status.textContent = `Fluxo completo: ${steps.length} etapas. Movimento reduzido ativo; todas as etapas permanecem visíveis.`;
      resetButton.disabled = false;
    }

    function play() {
      clearTimer();
      resetButton.disabled = false;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishWithoutMotion();
        return;
      }

      steps.forEach((step) => {
        step.classList.remove("is-complete", "is-active");
        step.removeAttribute("aria-current");
      });

      let index = 0;
      function advance() {
        if (index >= steps.length) {
          timer = undefined;
          status.textContent = `Fluxo concluído: ${steps.length} etapas percorridas.`;
          return;
        }

        setStep(index);
        index += 1;
        timer = window.setTimeout(advance, stepDelay);
      }

      advance();
    }

    function reset() {
      clearTimer();
      steps.forEach((step) => {
        step.classList.remove("is-complete", "is-active");
        step.removeAttribute("aria-current");
      });
      status.textContent = "Todas as etapas estão visíveis. Inicie para acompanhar o fluxo.";
      resetButton.disabled = true;
    }

    controls.hidden = false;
    resetButton.disabled = true;
    startButton.addEventListener("click", play);
    resetButton.addEventListener("click", reset);
  }

  document.querySelectorAll("[data-flow-demo]").forEach(initializeFlowDemo);
})();
