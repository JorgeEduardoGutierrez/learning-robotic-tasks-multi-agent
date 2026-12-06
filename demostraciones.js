const videoCatalog = [
  {
    id: "rl-navegacion-simulador", chapter: "4", format: "MuJoCo recapture",
    title: "Random-action exploration in MuJoCo",
    description: "Watch the differential-drive robot explore the same convex-obstacle map with two wheel-command ranges.",
    evidence: "Both recordings use the same start position and a 250-command budget. Initial headings and random commands vary. The inset follows the robot.",
  },
  {
    id: "rl-politica-simulador", chapter: "4", format: "MuJoCo footage",
    title: "A trained SAC policy in MuJoCo",
    description: "Watch the trained policy steer the robot around the convex obstacle and reach the marked goal.",
    evidence: "The archived run used a fixed start and goal, training seed 0, and wheel commands in [0, 1] per wheel.",
  },
  {
    id: "rl-exploracion", chapter: "4", format: "Data visualization",
    title: "From motion to cumulative coverage",
    description: "See how the two wheel-command ranges change which parts of the map the robot visits.",
    evidence: "The archived counts after 16,000 random commands were 132 and 218 cells out of 492, across 292 and 1,296 episodes respectively.",
  },
  {
    id: "hdrf-navegacion-simulador", chapter: "5", format: "MuJoCo footage",
    title: "A robot navigates with a heat-diffusion reward",
    description: "Watch the learned navigation policy in the concave-obstacle environment from the associated article.",
    evidence: "The article supplement labels this take as SAC with heat-diffusion shaping and the reward filter, with a fixed start and goal. Watch the robot approach the goal marker.",
  },
  {
    id: "hdrf-campo", chapter: "5", format: "Method visualization",
    title: "How diffusion shapes the reward field",
    description: "The goal acts as a heat source. See how convex and concave obstacles shape the reward field used for learning.",
    evidence: "The example reads two values from the archived 300 × 300 geometric grids.",
  },
  {
    id: "planificacion-difusion-jaco", chapter: "6", format: "MuJoCo replay",
    title: "From the configuration graph to motion",
    description: "Follow how the planner labels configurations, diffuses heat from the goal, and extracts a rising sequence for the Kinova Jaco.",
    evidence: "The replay shows nine archived arm configurations and eight verified graph transitions. A virtual probe defines the reaching goal.",
  },
  {
    id: "transformer-jaco-alcance", chapter: "7", format: "MuJoCo replay",
    title: "Jaco reaching with Top-1 and Top-3",
    description: "Both executions start at the same arm configuration. Top-1 follows the highest-ranked action, and Top-3 explores alternatives.",
    evidence: "The epoch-8 model reaches a cycle after 11 transitions under Top-1. Top-3 reaches the goal in 18 transitions.",
  },
  {
    id: "transformer-rb1-alcance", chapter: "7", format: "MuJoCo replay",
    title: "RB1 reaching with Top-1 and Top-3",
    description: "Watch two ways of using the same action ranking to move the mobile base toward its goal.",
    evidence: "For this epoch-11 example, Top-1 cycles after 12 transitions. Top-3 reaches the goal in 75 transitions.",
  },
  {
    id: "transformer-jaco-escape", chapter: "7", format: "MuJoCo replay",
    title: "Jaco escape from a conflict volume",
    description: "The sampled poses of the mobile base define a conflict volume for the mounted arm. The policy guides the arm out of it.",
    evidence: "The RB1 path contributes 97 sampled poses. The epoch-93 model reaches a clear arm configuration in one transition.",
  },
  {
    id: "transformer-rb1-escape", chapter: "7", format: "MuJoCo replay",
    title: "RB1 escape with Top-1 and Top-3",
    description: "The base starts inside an exclusion region. Watch how considering alternatives helps it find a clear configuration.",
    evidence: "With the epoch-54 model, Top-1 cycles after 9 transitions. Top-3 escapes in 13 transitions.",
  },
  {
    id: "transformer-jaco-reduccion", chapter: "7", format: "Method visualization",
    title: "From a point cloud to Jaco input tokens",
    description: "Watch how the method removes points using their collision relations in the graph before applying the Transformer input budget.",
    evidence: "The example reduces 173,358 surface points to 819 useful points, then selects 534 unique witnesses and 544 intermediate points. The final budget is 256 obstacle points plus 64 goal points. The cap can drop collision relations covered at the intermediate stage.",
  },
  {
    id: "coordinacion-sin-conflicto", chapter: "8", poster: "webp", format: "MuJoCo replay",
    title: "Navigation and reaching without a sampled collision",
    description: "The base follows its accepted route. The arm starts reaching when the bottle comes into its workspace.",
    evidence: "In this example the base takes 12 actions and the arm takes 11 reaching actions. The geometric criterion detects no collision at the sampled poses.",
  },
  {
    id: "coordinacion-escape-proactivo", chapter: "8", poster: "webp", format: "MuJoCo replay",
    title: "Proactive arm escape",
    description: "The escape agent predicts a conflict. The arm moves before the base reaches the predicted overlap.",
    evidence: "The base keeps its route. The arm uses one escape action in this example.",
  },
  {
    id: "coordinacion-pausa-escape", chapter: "8", poster: "webp", format: "MuJoCo replay",
    title: "Pause, escape, and release",
    description: "The RB1 base pauses when the arm-escape agent predicts an overlap with the sofa. Once the Kinova Jaco moves clear, the base resumes and the arm-reaching agent moves toward the bottle.",
    evidence: "The playback uses archived configurations. Timing in the video is set for viewing.",
  },
  {
    id: "coordinacion-replaneacion", chapter: "8", poster: "webp", format: "MuJoCo replay",
    title: "Base replanning with the arm fixed",
    description: "The escape agent marks the blocked transition. The navigation agent finds another route while the arm holds its pose.",
    evidence: "The accepted route uses 18 base actions after one transition is blocked.",
  },
  {
    id: "coordinacion-control-negativo", chapter: "8", poster: "webp", format: "MuJoCo replay",
    title: "Control case without coordination",
    description: "The base follows its original route as the mounted arm approaches the sofa.",
    evidence: "The replay stops at the first archived pose with a detected overlap, where the arm and sofa share three cells under the geometric criterion.",
  },
];

// Start times from the archived pause, escape, and release render receipt.
const coordinationMoments = [
  { time: 0, label: "Propose a route", description: "The navigation agent plans and publishes the RB1 route." },
  { time: 5.5, label: "Review and pause", description: "The arm-escape agent requests a pause. The red pose marks the predicted overlap." },
  { time: 8, label: "Move the arm clear", description: "The base holds position while the arm-escape agent changes the arm posture." },
  { time: 11.5, label: "Release the base", description: "The arm-escape agent signals that the transition is clear and the base can resume." },
  { time: 17, label: "Reach the bottle", description: "Once the target is within reach, the reaching agent moves the Kinova Jaco toward it." },
];
