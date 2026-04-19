# Technical Report: Mesh Circular Shift Visualizer

**Name:** Tayyab  
**Roll Number:** 23F-3058  
**Section:** BSE-B  

## 1. Introduction
In parallel computing, optimizing data movement across nodes is critical for performance. Circular q-shift is a fundamental communication operation where each node `i` in a process group of `p` nodes transfers its data to node `(i + q) mod p`. In a simple ring topology, this requires `O(p)` or `min{q, p - q}` steps. However, by logically arranging the nodes as a `√p × √p` 2D Mesh topology, we can execute the shift significantly faster.

This report documents the design and development of an interactive web application that visually simulates this operation on a grid. The visualization aids in understanding the mathematical properties of mesh routing by explicitly demonstrating the two-stage execution map: a row shift followed by a column shift. 

## 2. Algorithm Description
The circular shift on a `√p × √p` mesh takes advantage of orthogonal routing, executing in two distinct stages:

1. **Stage 1 — Row Shift:** Data at node `(row, col)` shifts circularly within its row by a distance of `(q mod √p)`.
   *Formula: `(col + (q mod √p)) mod √p`*
2. **Stage 2 — Column Shift:** The data shifts circularly within its column by a distance of `⌊q / √p⌋` (or an adjusted amount if there was a wrap-around row shift in Stage 1).
   *Formula: `(row + ⌊q / √p⌋ + wrap_carry) mod √p`*

**Worked Example:** `p=16`, `q=5`
* `√p = 4`
* **Stage 1:** Row shift amount = `5 mod 4 = 1`. Each node shifts its data 1 position right in its row. Data at `(0,3)` [Node 3] moves to `(0,0)` and generates a wrap_carry.
* **Stage 2:** Column shift amount = `⌊5 / 4⌋ = 1`. Nodes shift down 1 position. If there was a wrap_carry, it shifts down `1 + 1 = 2` positions. Data initially at Node 3 goes to Node 8 `(0,3) -> Stage 1 -> (0,0) with carry -> Stage 2 -> (1+1, 0) = (2,0)` which is Node 8. Validating: `(3 + 5) mod 16 = 8`.

## 3. Application Architecture
The visualizer is built using React.js and Vite. The application state is managed centrally and passed down to visualization components:

* **App.jsx**: Root component managing state (mesh grid state, animation progress, configurations for `p` and `q`).
* **ControlPanel**: Accepts user input for `p` (perfect squares 4–64) and `q`. Validates the input and triggers the start of the simulation sequence.
* **shiftLogic**: Pure functional module that computes the two-stage algorithms and coordinates. Generates deterministic state snapshots for Before, Stage 1, and Stage 2.
* **MeshGrid**: Visual engine that renders nodes. It leverages CSS transitions applied over calculated `translate(X,Y)` coordinates to produce fluid movement of data blocks.
* **ComplexityPanel**: Observes `p` and `q` dynamically displaying calculation comparisons.

## 4. Complexity Analysis
The primary metric for communication cost is the number of hops (steps) taken by data to reach its destination.
* **Ring Network Steps**: Data must travel linearly. The shortest path is either forward `q` or backward `p-q`. Thus, steps = `min{q, p - q}`.
* **Mesh Network Steps**: Data routes orthogonally. Max row steps are `(q mod √p)` and max column steps are `⌊q / √p⌋`. Thus, steps = `(q mod √p) + ⌊q / √p⌋`.

### Comparison Table
| p (Nodes) | q (Shift) | Ring Steps | Mesh Row Steps | Mesh Col Steps | Total Mesh Steps | Winner |
|-----------|-----------|------------|----------------|----------------|------------------|--------|
| 16        | 3         | 3          | 3              | 0              | 3                | Tie    |
| 16        | 5         | 5          | 1              | 1              | 2                | Mesh   |
| 16        | 7         | 7          | 3              | 1              | 4                | Mesh   |
| 64        | 5         | 5          | 5              | 0              | 5                | Tie    |
| 64        | 7         | 7          | 7              | 0              | 7                | Tie    |
| 64        | 21        | 21         | 5              | 2              | 7                | Mesh   |

The mesh topology demonstrates clear asymptotic advantages as network size and shift distances increase. 

## 5. Deployment Guide
**Prerequisites:** Git and Node.js installed.

1. **Local Setup:**
   - Clone the git repository: `git clone <YOUR_GITHUB_REPO_URL>`
   - Navigate into the directory: `cd mesh-shift-visualizer`
   - Install dependencies: `npm install`
   - Run development server: `npm run dev`
2. **GitHub Setup:**
   - Create a new public repository on GitHub.
   - Run `git remote add origin <YOUR_GITHUB_REPO_URL>` and `git push -u origin master`.
3. **Vercel Deployment:**
   - Go to [Vercel](https://vercel.com/) and link your GitHub account.
   - Import the repository and set the framework preset to "Vite".
   - Click "Deploy". The application will be automatically built and securely hosted.

## 6. Screenshots
*Replace these tags with actual screenshots containing your browser window and live Vercel URL.*

**Image 1: Initial State (Configuration p=16, q=5)**
[Insert Initial State Screenshot here]

**Image 2: Mid-Animation (After Row Shift Stage 1)**
[Insert Stage 1 Screenshot here]

**Image 3: Final State (After Column Shift Stage 2)**
*(Live URL should be visible in address bar)*
[Insert Final State Screenshot here]
