(function (global) {
  "use strict";

  function letterFrequency(text) {
    const frequencies = {};
    for (const letter of text.toLowerCase()) {
      if (/^[a-z]$/.test(letter)) frequencies[letter] = (frequencies[letter] || 0) + 1;
    }
    return frequencies;
  }

  function dot(left, right) {
    return left.reduce((sum, value, index) => sum + value * right[index], 0);
  }

  function vectorAdd(left, right) {
    return left.map((value, index) => value + right[index]);
  }

  function vectorSubtract(left, right) {
    return left.map((value, index) => value - right[index]);
  }

  function bayesPosterior(prior, sensitivity, falsePositiveRate) {
    return sensitivity * prior /
      (sensitivity * prior + falsePositiveRate * (1 - prior));
  }

  function classificationMetrics(tp, fp, fn, tn) {
    const precision = tp / (tp + fp);
    const recall = tp / (tp + fn);
    return {
      accuracy: (tp + tn) / (tp + fp + fn + tn),
      precision,
      recall,
      f1: 2 * precision * recall / (precision + recall),
    };
  }

  function softmax(scores) {
    const maximum = Math.max(...scores);
    const exponentials = scores.map((score) => Math.exp(score - maximum));
    const total = exponentials.reduce((sum, value) => sum + value, 0);
    return exponentials.map((value) => value / total);
  }

  function reconstructWeight(counts, examples) {
    return examples.reduce(
      (weight, example, index) => vectorAdd(weight, example.map((value) => value * counts[index])),
      Array(examples[0].length).fill(0),
    );
  }

  const EXAMPLES = [
    [1, 0, 1, 0, 1],
    [1, 1, 0, 0, 0],
    [1, 0, 0, 1, 1],
    [1, 0, 1, 1, 1],
  ];

  const QUESTIONS = [
    {
      number: 1,
      points: 8,
      label: "Python frequencies",
      title: "Build a letter-frequency dictionary",
      prompt: "Count each letter in “my hovercraft is full of eels,” ignoring spaces and case.",
      steps: ["q1-plan", "q1-loop", "q1-trace", "q1-answer"],
    },
    {
      number: 2,
      points: 10,
      label: "Perceptron update",
      title: "Score, detect the mistake, update",
      prompt: "Score example 0 with the two current class vectors, then perform one multiclass Perceptron update.",
      steps: ["q2-setup", "q2-score", "q2-update", "q2-answer"],
    },
    {
      number: 3,
      points: 8,
      label: "Train / dev / test",
      title: "Give every data split one job",
      prompt: "Explain concretely how training, development, and test sets are used while creating a classifier.",
      steps: ["q3-train", "q3-dev", "q3-test", "q3-answer"],
    },
    {
      number: 4,
      points: 12,
      label: "Bayes’ Rule",
      title: "A positive match for a rare construction",
      prompt: "With prevalence 1/100,000, sensitivity 0.95, and false-positive rate 0.005, find P(gap | positive).",
      steps: ["q4-prior", "q4-positive", "q4-normalize", "q4-answer"],
    },
    {
      number: 5,
      points: 10,
      label: "Precision / recall / F₁",
      title: "Read the picture as a confusion matrix",
      prompt: "Everything inside the circle is predicted x. Count TP, FP, FN, and TN, then calculate precision, recall, and F₁.",
      steps: ["q5-count", "q5-precision", "q5-recall", "q5-answer"],
    },
    {
      number: 6,
      points: 10,
      label: "Logistic vs. Perceptron",
      title: "Compare two training updates",
      prompt: "Explain when each binary model updates and how large its correction is. Interpret w ← w + η(y − p)x.",
      steps: ["q6-shared", "q6-perceptron", "q6-logistic", "q6-answer"],
    },
    {
      number: 7,
      points: 12,
      label: "Kernelized Perceptron",
      title: "Replace weights with counts and examples",
      prompt: "Reconstruct the weights from per-example counts, score example 0, update the counts, and explain kernelization.",
      steps: ["q7-reconstruct", "q7-score", "q7-update", "q7-kernel", "q7-answer"],
    },
    {
      number: 8,
      points: 8,
      label: "Feature design",
      title: "Design non-lexical email features",
      prompt: "Propose useful features beyond words or embeddings for primary, promotions, social, and spam classification.",
      steps: ["q8-message", "q8-sender", "q8-structure", "q8-answer"],
    },
    {
      number: 9,
      points: 12,
      label: "PPMI and SVD",
      title: "Compress co-occurrence into embeddings",
      prompt: "Explain what SVD contributes beyond a raw PPMI row and what is gained by truncating the result.",
      steps: ["q9-ppmi", "q9-svd", "q9-truncate", "q9-answer"],
    },
    {
      number: 10,
      points: 10,
      label: "Multilayer Perceptron",
      title: "Follow the matrices to softmax",
      prompt: "Describe the forward pass with tanh, explain softmax, and identify the task implied by two output values.",
      steps: ["q10-picture", "q10-hidden", "q10-output", "q10-softmax", "q10-answer"],
    },
  ];

  function scene(kicker, title, body) {
    return `<section class="scene"><div class="step-kicker">${kicker}</div><h3>${title}</h3>${body}</section>`;
  }

  function vectorRow(label, values, changed = []) {
    return `<tr><th>${label}</th>${values.map((value, index) => `<td class="${changed.includes(index) ? "changed" : ""}">${value}</td>`).join("")}</tr>`;
  }

  function vectorTable(rows) {
    return `<table class="vector-table"><thead><tr><th>vector</th><th>bias</th><th>f₁</th><th>f₂</th><th>f₃</th><th>f₄</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
  }

  function metricCards() {
    return `<div class="cards"><div class="card good"><span class="metric">4</span><h4>True positives</h4><p>x inside the circle</p></div><div class="card bad"><span class="metric">1</span><h4>False positive</h4><p>o inside the circle</p></div><div class="card bad"><span class="metric">2</span><h4>False negatives</h4><p>x outside the circle</p></div><div class="card"><span class="metric">3</span><h4>True negatives</h4><p>o outside the circle</p></div></div>`;
  }

  function renderScene(name) {
    const frequencies = letterFrequency("my hovercraft is full of eels");
    const posterior = bayesPosterior(1 / 100000, 0.95, 0.005);
    const metrics = classificationMetrics(4, 1, 2, 3);

    switch (name) {
      case "q1-plan":
        return scene("Step 1 · Decide what counts", "Visit one character at a time", `<p>Lowercase the string first. Keep letters and skip spaces. A dictionary lets each distinct letter have one running count.</p><div class="pipeline"><span class="pipeline-step on">mystring.lower()</span><span class="pipeline-arrow">→</span><span class="pipeline-step">one character</span><span class="pipeline-arrow">→</span><span class="pipeline-step">letter?</span><span class="pipeline-arrow">→</span><span class="pipeline-step">increment</span></div>`);
      case "q1-loop":
        return scene("Step 2 · Write the loop", "Use get to handle new and familiar letters", `<div class="code-card">frequencies = {}
for letter in mystring.lower():
    if letter.isalpha():
        frequencies[letter] = frequencies.get(letter, 0) + 1</div><p><code>get(letter, 0)</code> returns zero the first time a letter appears and its current count thereafter.</p>`);
      case "q1-trace":
        return scene("Step 3 · Trace a repeated letter", "The same key is updated again", `<div class="pipeline"><span class="pipeline-step">hovercraft: e</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">e = 1</span><span class="pipeline-arrow">→</span><span class="pipeline-step">eels: e</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">e = 2</span><span class="pipeline-arrow">→</span><span class="pipeline-step">eels: e</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">e = 3</span></div><p>The spaces never become dictionary keys because <code>" ".isalpha()</code> is false.</p>`);
      case "q1-answer":
        return scene("Model answer", "The requested examples now agree", `<div class="answer-card"><strong>Core answer:</strong> initialize an empty dictionary, normalize case, skip nonletters, and increment with <code>get(..., 0)</code>.</div><div class="cards">${Object.entries(frequencies).sort().map(([letter, count]) => `<div class="card"><span class="metric">${count}</span><h4>${letter}</h4></div>`).join("")}</div>`);

      case "q2-setup":
        return scene("Step 1 · Align the vectors", "Example 0 activates bias, f₂, and f₄", `${vectorTable([vectorRow("x₀", EXAMPLES[0]), vectorRow("w₀", [0, 0, 0, 0, 0]), vectorRow("w₁", [1, 0, 0, 1, 1])])}<p>Only positions where the example contains a 1 contribute to a dot product or change during an update.</p>`);
      case "q2-score":
        return scene("Step 2 · Score both classes", "Class 1 wins the comparison", `<div class="compare"><div><h4>Class 0</h4><div class="formula-card">x₀ · w₀<br>= 1(0)+0(0)+1(0)+0(0)+1(0)<br><strong>= 0</strong></div></div><div><h4>Class 1</h4><div class="formula-card">x₀ · w₁<br>= 1(1)+0(0)+1(0)+0(1)+1(1)<br><strong>= 2</strong></div></div></div><p>The prediction is class 1, but the gold label for example 0 is class 0.</p>`);
      case "q2-update":
        return scene("Step 3 · Correct the mistake", "Reward gold; penalize the incorrect prediction", `<div class="formula-card">w₀ ← w₀ + x₀<br>w₁ ← w₁ − x₀</div>${vectorTable([vectorRow("new w₀", [1, 0, 1, 0, 1], [0, 2, 4]), vectorRow("new w₁", [0, 0, -1, 1, 0], [0, 2, 4])])}`);
      case "q2-answer":
        return scene("Model answer", "One score comparison, then two vector updates", `<div class="answer-card"><strong>Prediction:</strong> class 1 because 2 &gt; 0.<br><strong>Gold:</strong> class 0.<br><strong>Final weights:</strong> w₀ = [1,0,1,0,1] and w₁ = [0,0,−1,1,0].</div>`);

      case "q3-train":
        return scene("Step 1 · Training set", "Learn the model parameters", `<div class="pipeline"><span class="pipeline-step on">labeled training examples</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">fit weights</span><span class="pipeline-arrow">→</span><span class="pipeline-step">candidate model</span></div><p>For a spam classifier, the training messages drive the Perceptron updates. The model is allowed to see these labels repeatedly.</p>`);
      case "q3-dev":
        return scene("Step 2 · Development set", "Make design choices without touching the test set", `<div class="cards"><div class="card active"><h4>Features</h4><p>Should links, sender domain, or character n-grams be included?</p></div><div class="card active"><h4>Hyperparameters</h4><p>How many epochs or how much regularization?</p></div><div class="card active"><h4>Threshold</h4><p>Which operating point gives the desired trade-off?</p></div></div><p>Try alternatives on development data. These choices are part of training the overall system.</p>`);
      case "q3-test":
        return scene("Step 3 · Test set", "Open it only after choices are fixed", `<div class="pipeline"><span class="pipeline-step">final pipeline</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">held-out test data</span><span class="pipeline-arrow">→</span><span class="pipeline-step">final estimate</span></div><div class="answer-card"><strong>Do not tune after seeing the test result.</strong> Otherwise the test set quietly becomes another development set.</div>`);
      case "q3-answer":
        return scene("Model answer", "Train, choose, then evaluate once", `<div class="compare"><div><h4>Training</h4><p>Fit model weights on labeled examples.</p></div><div><h4>Development</h4><p>Choose features, hyperparameters, stopping, and thresholds.</p></div><div><h4>Test</h4><p>After everything is fixed, report one unbiased final result.</p></div><div><h4>Key danger</h4><p>Repeatedly checking test performance causes data leakage.</p></div></div>`);

      case "q4-prior":
        return scene("Step 1 · Start with the base rate", "Use 20 million sentences to avoid awkward fractions", `<div class="tree"><div class="tree-node"><strong>20,000,000</strong><small>sentences</small></div><div class="tree-row"><div class="tree-node good"><strong>200</strong><small>contain a gap · × 1/100,000</small></div><div class="tree-node"><strong>19,999,800</strong><small>do not contain a gap</small></div></div></div><p>The rare class begins tiny. That fact must remain in the calculation.</p>`);
      case "q4-positive":
        return scene("Step 2 · Follow the positive branches", "Sensitivity produces true positives; false-positive rate produces false alarms", `<div class="tree-row"><div class="tree-node good"><strong>190</strong><small>true positives<br>200 × 0.95</small></div><div class="tree-node bad"><strong>99,999</strong><small>false positives<br>19,999,800 × 0.005</small></div></div><p>The matcher is good, but the negative population is nearly 100,000 times larger.</p>`);
      case "q4-normalize":
        return scene("Step 3 · Condition on a positive result", "Keep only sentences for which the matcher said positive", `<div class="formula-card">P(gap | +)<br>= true positives / all positives<br>= 190 / (190 + 99,999)<br>= ${posterior.toFixed(6)}</div>`);
      case "q4-answer":
        return scene("Model answer", "The posterior is about 0.19 percent", `<div class="answer-card"><strong>P(gap | positive) ≈ ${(posterior * 100).toFixed(2)}%.</strong><br>The result is low because a 0.5% false-positive rate applied to almost 20 million ordinary sentences creates far more positives than the rare construction does.</div>`);

      case "q5-count":
        return scene("Step 1 · Translate the picture", "Inside means predicted x; the letter gives the gold class", `<div class="image-grid"><div class="figure"><img src="assets/precision-recall.png" alt="x and o items inside and outside a decision circle"></div><div>${metricCards()}</div></div>`);
      case "q5-precision":
        return scene("Step 2 · Precision", "Of the items predicted x, how many really are x?", `${metricCards()}<div class="formula-card">precision = TP / (TP + FP)<br>= 4 / (4 + 1)<br><strong>= 0.80</strong></div>`);
      case "q5-recall":
        return scene("Step 3 · Recall", "Of all actual x items, how many did the classifier find?", `<div class="formula-card">recall = TP / (TP + FN)<br>= 4 / (4 + 2)<br><strong>= 2/3 ≈ 0.67</strong></div><p>The two x items outside the circle lower recall, not precision.</p>`);
      case "q5-answer":
        return scene("Model answer", "Combine precision and recall with the harmonic mean", `<div class="cards"><div class="card good"><span class="metric">${metrics.precision.toFixed(2)}</span><h4>Precision</h4></div><div class="card good"><span class="metric">${metrics.recall.toFixed(2)}</span><h4>Recall</h4></div><div class="card good"><span class="metric">${metrics.f1.toFixed(2)}</span><h4>F₁</h4></div></div><div class="formula-card">F₁ = 2TP / (2TP + FP + FN)<br>= 8 / (8 + 1 + 2)<br>= 8/11 ≈ 0.73</div>`);

      case "q6-shared":
        return scene("Step 1 · Shared starting point", "Both models begin with a linear score", `<div class="formula-card">score = w · x</div><p>In this binary version there is one weight vector. The models differ in what they do after producing the score.</p>`);
      case "q6-perceptron":
        return scene("Step 2 · Perceptron", "Update only after a classification mistake", `<div class="card gold"><h4>Mistake-driven correction</h4><p>For labels −1 and +1: <code>w ← w + yx</code>. The active features receive a fixed-size ±1 correction. A correct prediction produces no update.</p></div>`);
      case "q6-logistic":
        return scene("Step 3 · Logistic regression", "Update according to probability error", `<div class="formula-card">w ← w + η(y − p)x</div><div class="cards"><div class="card"><span class="metric">y</span><h4>gold value</h4><p>0 or 1</p></div><div class="card"><span class="metric">p</span><h4>predicted probability</h4><p>for class 1</p></div><div class="card"><span class="metric">η</span><h4>learning rate</h4><p>step size</p></div></div><p>Even a correct top-label prediction updates if its probability is not exactly the gold value.</p>`);
      case "q6-answer":
        return scene("Model answer", "Fixed mistake correction versus graded probability correction", `<div class="compare"><div><h4>Perceptron</h4><ul><li>Updates only on mistakes</li><li>Adds or subtracts the active features</li><li>Does not produce probabilities</li></ul></div><div><h4>Logistic regression</h4><ul><li>Updates on every example</li><li>Scales by η(y − p)</li><li>Learns from cross-entropy</li></ul></div></div><div class="answer-card">For multiclass logistic regression, each class c has its own vector and receives the analogous update η(y<sub>c</sub> − p<sub>c</sub>)x.</div>`);

      case "q7-reconstruct":
        return scene("Step 1 · Reconstruct the primal weights", "A count says how many copies of each stored example belong in a class vector", `<div class="formula-card">w<sub>c</sub> = Σᵢ counts[c][i] xᵢ</div><table class="count-table"><thead><tr><th>class</th><th>x₀</th><th>x₁</th><th>x₂</th><th>x₃</th><th>reconstructed weight</th></tr></thead><tbody><tr><th>0</th><td>0</td><td>0</td><td>0</td><td>0</td><td>[0,0,0,0,0]</td></tr><tr><th>1</th><td>0</td><td class="positive">1</td><td>0</td><td>0</td><td>x₁ = [1,1,0,0,0]</td></tr></tbody></table>`);
      case "q7-score":
        return scene("Step 2 · Score without explicitly using w", "Compare the new example with stored examples", `<div class="compare"><div><h4>Class 0</h4><div class="formula-card">all counts are 0<br><strong>s₀(x₀) = 0</strong></div></div><div><h4>Class 1</h4><div class="formula-card">1 × K(x₁,x₀)<br>= 1 × (x₁ · x₀)<br>= 1 × 1<br><strong>= 1</strong></div></div></div><p>The predicted class is 1; the gold class is 0.</p>`);
      case "q7-update":
        return scene("Step 3 · Update counts for the current example", "Reward gold class 0; penalize predicted class 1", `<table class="count-table"><thead><tr><th>class</th><th>x₀</th><th>x₁</th><th>x₂</th><th>x₃</th></tr></thead><tbody><tr><th>0</th><td class="changed">1</td><td>0</td><td>0</td><td>0</td></tr><tr><th>1</th><td class="changed">−1</td><td>1</td><td>0</td><td>0</td></tr></tbody></table><p>Only the column for the current example changes.</p>`);
      case "q7-kernel":
        return scene("Step 4 · Use the kernel trick", "Replace the dot product with a valid nonlinear kernel", `<div class="pipeline"><span class="pipeline-step">xᵢ · x</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">K(xᵢ,x)</span><span class="pipeline-arrow">→</span><span class="pipeline-step">implicit richer features</span></div><div class="cards"><div class="card"><h4>Polynomial</h4><p>K(x,z) = (x·z + c)<sup>d</sup></p></div><div class="card"><h4>RBF</h4><p>High similarity for nearby points</p></div></div>`);
      case "q7-answer":
        return scene("Model answer", "The dual view stores examples and coefficients", `<div class="answer-card"><strong>Weights:</strong> w₀ = [0,0,0,0,0], w₁ = [1,1,0,0,0].<br><strong>Scores:</strong> 0 and 1, so prediction = class 1.<br><strong>Updated counts:</strong> [1,0,0,0] and [−1,1,0,0].<br><strong>Nonlinearity:</strong> replace the dot product with a valid kernel.</div>`);

      case "q8-message":
        return scene("Step 1 · Look beyond word identity", "An email has structure and metadata", `<dl class="email"><dt>From</dt><dd>deals@shop.example</dd><dt>To</dt><dd>you@example.edu</dd><dt>Subject</dt><dd>This weekend only!</dd><dt>Body</dt><dd><strong>40% off</strong> · <u>Shop now</u> · Unsubscribe</dd></dl><p>The question excludes words and embeddings, but all these surrounding properties remain available.</p>`);
      case "q8-sender":
        return scene("Step 2 · Sender and relationship features", "Who sent the message, and how does the user know them?", `<div class="cards"><div class="card active"><h4>Sender domain</h4><p>Retail domains often send promotions.</p></div><div class="card active"><h4>In contacts?</h4><p>Known people often belong in primary or social.</p></div><div class="card active"><h4>Prior replies</h4><p>A conversation history suggests primary mail.</p></div><div class="card active"><h4>Recipient count</h4><p>Large bulk lists can signal promotions or spam.</p></div></div>`);
      case "q8-structure":
        return scene("Step 3 · Message-shape features", "Formatting and delivery patterns carry useful evidence", `<p><span class="feature-tag">number of links</span><span class="feature-tag">link domains</span><span class="feature-tag">HTML/plain text</span><span class="feature-tag">image count</span><span class="feature-tag">unsubscribe link</span><span class="feature-tag">attachment type</span><span class="feature-tag">reply header</span><span class="feature-tag">sending time</span></p><p>No single feature settles the class. The classifier learns how their weights combine.</p>`);
      case "q8-answer":
        return scene("Model answer", "Choose several signals and justify each", `<div class="answer-card">A strong answer names at least four concrete features and explains their expected connection to the classes. For example: sender domain, whether the sender is a known contact, recipient count, reply history, number and destination of links, HTML formatting, images, unsubscribe links, attachment type, and sending time.</div>`);

      case "q9-ppmi":
        return scene("Step 1 · Start with PPMI rows", "Useful, but long and sparse", `<div class="matrix-flow"><div class="matrix-block sparse"><strong>PPMI<br>8 × 8</strong></div><span class="pipeline-arrow">→</span><div class="matrix-block"><strong>one row per word<br>8 context features</strong></div><span></span><span></span></div><p>In the notebook, this is 1,000 × 1,000. Many entries are zero, and each coordinate is tied to one context word.</p>`);
      case "q9-svd":
        return scene("Step 2 · SVD changes coordinates", "Recurring co-occurrence patterns become latent dimensions", `<div class="formula-card">PPMI = U Σ Vᵀ<br>word representation = U Σ</div><div class="matrix-flow"><div class="matrix-block sparse"><strong>context-word coordinates</strong></div><span class="pipeline-arrow">→</span><div class="matrix-block dense"><strong>latent coordinates<br>strongest first</strong></div><span></span><span></span></div>`);
      case "q9-truncate":
        return scene("Step 3 · Keep only the first dimensions", "Discard weaker detail", `<div class="matrix-flow"><div class="matrix-block dense"><strong>UΣ<br>8 × 8</strong></div><span class="pipeline-arrow">→</span><div class="matrix-block truncated"><strong>U₄Σ₄<br>8 × 4</strong></div><span></span><span></span></div><div class="cards"><div class="card good"><h4>Less storage</h4><p>Four values instead of eight per word.</p></div><div class="card good"><h4>Faster comparison</h4><p>Shorter vectors require less work.</p></div><div class="card good"><h4>Denoising</h4><p>Weak corpus-specific dimensions disappear.</p></div></div>`);
      case "q9-answer":
        return scene("Model answer", "SVD organizes; truncation compresses", `<div class="compare"><div><h4>Benefit of SVD</h4><p>It reexpresses sparse context counts as latent co-occurrence directions ordered by importance. Related words can share distributed patterns.</p></div><div><h4>Benefit of truncation</h4><p>Keeping only the strongest dimensions reduces memory and computation and can discard noise while preserving useful structure.</p></div></div>`);

      case "q10-picture":
        return scene("Step 1 · Read layers, not individual arrows", "Two inputs → three hidden values → two scores", `<div class="figure"><img src="assets/mlp-as-neurons.svg" alt="A multilayer Perceptron with two inputs, three tanh hidden units, two output scores, and softmax"></div>`);
      case "q10-hidden":
        return scene("Step 2 · Compute the hidden layer", "One matrix multiplication, then tanh", `<div class="formula-card">z₁ = xW₁ + b₁<br>h = tanh(z₁)</div><div class="pipeline"><span class="pipeline-step">x<br>1 × 2</span><span class="pipeline-arrow">×</span><span class="pipeline-step">W₁<br>2 × 3</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">z₁<br>1 × 3</span><span class="pipeline-arrow">tanh</span><span class="pipeline-step on">h<br>1 × 3</span></div>`);
      case "q10-output":
        return scene("Step 3 · Compute two class scores", "The hidden representation feeds a second linear transformation", `<div class="formula-card">z₂ = hW₂ + b₂</div><div class="pipeline"><span class="pipeline-step">h<br>1 × 3</span><span class="pipeline-arrow">×</span><span class="pipeline-step">W₂<br>3 × 2</span><span class="pipeline-arrow">→</span><span class="pipeline-step on">z₂<br>1 × 2 scores</span></div><p>The scores can be any real numbers. They do not yet sum to one.</p>`);
      case "q10-softmax": {
        const probabilities = softmax([1.2, 0.3]);
        return scene("Step 4 · Normalize with softmax", "Turn two scores into one probability distribution", `<div class="formula-card">ŷ = softmax(z₂)</div><div class="softmax-bars"><div class="bar-row"><strong>class 0</strong><div class="bar-track"><div class="bar-fill" style="width:${probabilities[0] * 100}%"></div></div><span>${probabilities[0].toFixed(3)}</span></div><div class="bar-row"><strong>class 1</strong><div class="bar-track"><div class="bar-fill" style="width:${probabilities[1] * 100}%"></div></div><span>${probabilities[1].toFixed(3)}</span></div></div><p>Softmax makes every value nonnegative and makes the two values sum to 1.</p>`);
      }
      case "q10-answer":
        return scene("Model answer", "This is a two-class classifier", `<div class="answer-card"><strong>Forward pass:</strong> z₁ = xW₁ + b₁; h = tanh(z₁); z₂ = hW₂ + b₂; ŷ = softmax(z₂).<br><br><strong>Softmax:</strong> converts the two output scores into a probability distribution over two mutually exclusive classes. Two output probabilities tell us that this particular architecture performs two-class classification.</div>`);
      default:
        return scene("Walkthrough", "Choose a problem", "<p>Select one of the ten quiz questions.</p>");
    }
  }

  const api = {
    QUESTIONS,
    EXAMPLES,
    letterFrequency,
    dot,
    vectorAdd,
    vectorSubtract,
    bayesPosterior,
    classificationMetrics,
    softmax,
    reconstructWeight,
    renderScene,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.FinalQuizDemo = api;

  if (typeof document === "undefined") return;

  const questionNav = document.getElementById("question-nav");
  const questionMeta = document.getElementById("question-meta");
  const questionTitle = document.getElementById("question-title");
  const questionPrompt = document.getElementById("question-prompt");
  const stepCounter = document.getElementById("step-counter");
  const sceneElement = document.getElementById("scene");
  const sceneWrap = document.getElementById("scene-wrap");
  const previousStep = document.getElementById("previous-step");
  const nextStep = document.getElementById("next-step");
  const progressFill = document.getElementById("progress-fill");

  let questionIndex = 0;
  let stepIndex = 0;
  const initialParameters = new URLSearchParams(global.location.search);
  const requestedQuestion = Number(initialParameters.get("q"));
  const requestedStep = Number(initialParameters.get("step"));
  if (Number.isInteger(requestedQuestion) && requestedQuestion >= 1 && requestedQuestion <= QUESTIONS.length) {
    questionIndex = requestedQuestion - 1;
  }
  if (Number.isInteger(requestedStep) && requestedStep >= 1 && requestedStep <= QUESTIONS[questionIndex].steps.length) {
    stepIndex = requestedStep - 1;
  }

  function renderNav() {
    questionNav.innerHTML = QUESTIONS.map((question, index) => `<button class="question-button ${index === questionIndex ? "active" : ""}" type="button" data-question="${index}"><span class="question-number">${question.number}</span><span class="question-label">${question.label}</span><span class="question-points">${question.points} pts</span></button>`).join("");
    questionNav.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        questionIndex = Number(button.dataset.question);
        stepIndex = 0;
        render();
      });
    });
    questionNav.querySelector(".active")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function render() {
    const question = QUESTIONS[questionIndex];
    global.history.replaceState(null, "", `?q=${question.number}&step=${stepIndex + 1}`);
    questionMeta.textContent = `Problem ${question.number} · ${question.points} points`;
    questionTitle.textContent = question.title;
    questionPrompt.textContent = question.prompt;
    stepCounter.textContent = `Step ${stepIndex + 1} of ${question.steps.length}`;
    sceneElement.innerHTML = renderScene(question.steps[stepIndex]);
    sceneWrap.scrollTop = 0;
    progressFill.style.width = `${((stepIndex + 1) / question.steps.length) * 100}%`;

    previousStep.disabled = questionIndex === 0 && stepIndex === 0;
    nextStep.disabled = questionIndex === QUESTIONS.length - 1 && stepIndex === question.steps.length - 1;
    previousStep.textContent = stepIndex === 0 ? "← Previous problem" : "← Previous";
    nextStep.textContent = stepIndex === question.steps.length - 1 ? "Next problem →" : "Next →";
    renderNav();
  }

  function goNext() {
    const question = QUESTIONS[questionIndex];
    if (stepIndex < question.steps.length - 1) stepIndex += 1;
    else if (questionIndex < QUESTIONS.length - 1) {
      questionIndex += 1;
      stepIndex = 0;
    }
    render();
  }

  function goPrevious() {
    if (stepIndex > 0) stepIndex -= 1;
    else if (questionIndex > 0) {
      questionIndex -= 1;
      stepIndex = QUESTIONS[questionIndex].steps.length - 1;
    }
    render();
  }

  nextStep.addEventListener("click", goNext);
  previousStep.addEventListener("click", goPrevious);
  document.addEventListener("keydown", (event) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (event.key === "ArrowRight") goNext();
    if (event.key === "ArrowLeft") goPrevious();
    if (event.key === "ArrowDown" && questionIndex < QUESTIONS.length - 1) {
      questionIndex += 1;
      stepIndex = 0;
      render();
    }
    if (event.key === "ArrowUp" && questionIndex > 0) {
      questionIndex -= 1;
      stepIndex = 0;
      render();
    }
  });

  render();
})(typeof globalThis !== "undefined" ? globalThis : this);
