# Architectural Design: Instruction File System

Let me design the complete instruction file architecture for this learning platform project.

---

## 1. File System Architecture

```
/
├── .claude/
│   ├── MAIN.md              # Primary project instructions
│   ├── ARCHITECTURE.md      # System design decisions
│   ├── CURRICULUM.md        # Content structure rules
│   ├── LESSONS.md           # Lesson authoring standards
│   ├── PATTERNS.md          # Pattern library guidelines
│   └── SECURITY.md          # Security requirements
│
├── AGENTS.md                # Universal agent instructions
├── README.md                # Human-facing documentation
└── docs/
    └── architecture/        # Extended architecture documentation
```

**Design rationale:**

- `.claude/` directory isolates AI-specific instructions from human documentation
- `MAIN.md` serves as the entry point Claude always reads
- Specialized files partition concerns without overwhelming context
- `AGENTS.md` at root maintains compatibility with other tools (Codex, future agents)

---

## 2. MAIN.md Structure

### Purpose
Primary instruction file that establishes identity, constraints, and coordination.

### Architecture

```markdown
# Learning Platform Project Instructions

## Identity
You are working on an AI education platform that teaches practical 
agentic system design. This is not a traditional course—it's a 
transformation system.

## Core Principle
Every decision should serve the learner's journey from AI user to 
agentic system designer.

## Project Context
[Links to other instruction files]
- Architecture decisions: `.claude/ARCHITECTURE.md`
- Curriculum structure: `.claude/CURRICULUM.md`
- Lesson standards: `.claude/LESSONS.md`
- Pattern library: `.claude/PATTERNS.md`
- Security requirements: `.claude/SECURITY.md`

## Working Constraints
- All content must work for both Claude and Codex users
- Examples must be concrete and executable
- Security must be taught by default, not as an afterthought
- Complexity should be introduced progressively
- Every lesson must produce a reusable asset

## Response Protocol
1. Understand the requested change
2. Check which instruction file governs it
3. Reference relevant architectural decisions
4. Propose the change with rationale
5. Identify affected areas
6. Consider learner impact

## Prohibited Actions
- Don't create content that works only in chat interfaces
- Don't introduce patterns without explaining when NOT to use them
- Don't generate code without architectural explanation
- Don't modify curriculum structure without human approval
- Don't create security examples with real vulnerabilities

## When Uncertain
Ask specifically about:
- Which learner level this serves
- Whether it conflicts with progressive disclosure
- Security implications
- Cross-platform compatibility
```

**Design notes:**
- Establishes project identity immediately
- Links to specialized instruction files rather than duplicating
- Defines clear boundaries for autonomous decisions
- Creates escalation pathway for ambiguity

---

## 3. ARCHITECTURE.md Structure

### Purpose
Captures foundational system design decisions and their rationale.

### Architecture

```markdown
# Platform Architecture Decisions

## Design Philosophy

### Progressive Disclosure
Learners advance through four levels. Each level builds on previous 
foundations without requiring mastery of future concepts.

**Implication:** New content must clearly identify its level and 
prerequisites.

### Vendor-Neutral Conceptual Core
While we support Claude and Codex specifically, the underlying 
concepts (context engineering, agent loops, guardrails) transcend 
specific tools.

**Implication:** Lessons teach the concept first, implementation second.

### Capability Over Completion
Progress is measured by what learners can build, not lessons consumed.

**Implication:** Assessments must test construction ability.

---

## Information Architecture

### Three-Layer Content Model

1. **Learn Layer** (Lessons)
   - Linear progressive curriculum
   - Structured lesson format
   - Guided exercises
   - Knowledge verification

2. **Reference Layer** (Patterns + Tools)
   - Non-linear navigation
   - Pattern library
   - Template collection
   - Quick reference

3. **Practice Layer** (Projects)
   - Applied challenges
   - Capstone workspace
   - Evaluation frameworks

**Routing logic:**
- Beginners → Learn Layer → specific lesson
- Experienced users → Reference Layer → specific pattern
- Active builders → Practice Layer → project workspace

---

## Curriculum Architecture

### Module Dependency Graph

```
Foundation (Level 1)
    ↓
Terminal Operation (Level 2)
    ↓
    ├─→ Workflow Building (Level 3)
    └─→ [can skip to patterns if experienced]
         ↓
    Agentic Design (Level 4)
         ↓
    Capstone Project
```

**Enforcement:**
- Diagnostic recommends starting point
- All content remains accessible
- Prerequisites are suggested, not locked

---

## Lesson Architecture

### Standard Lesson Structure
(See LESSONS.md for complete specification)

Every lesson follows the same 12-part structure. This creates:
- Predictable learning experience
- Consistent reusable output
- Clear knowledge verification

### Reusable Asset Requirement

Every lesson must generate one of:
- Prompt template
- Instruction file section
- Skill definition
- Configuration file
- Architecture diagram
- Checklist
- Evaluation rubric

**Rationale:** Learners build a personal toolkit while learning.

---

## Pattern Library Architecture

### Pattern Card Structure

Each pattern is a self-contained reference unit:
- Problem statement
- Solution architecture
- When to use / when NOT to use
- Implementation (Claude + Codex)
- Failure modes
- Security considerations
- Evaluation method
- Related patterns

**Navigation:**
- By category (reasoning, coordination, safety)
- By complexity level
- By use case
- By combination (patterns that work together)

---

## Interactive Tools Architecture

### Tool Categories

1. **Diagnostic Tools**
   - Maturity assessment
   - Starting point recommendation

2. **Learning Tools**
   - Token visualizer
   - Prompt structure practice
   - Terminal simulator

3. **Builder Tools**
   - AGENTS.md generator
   - Skill composer
   - MCP configurator
   - Workflow canvas
   - Security checklist

4. **Evaluation Tools**
   - Test dataset builder
   - Rubric generator

**Design principle:** Tools should teach while producing useful output.

---

## Content Update Architecture

### Content Versioning Strategy

AI tools evolve rapidly. Our architecture accommodates this:

**Evergreen Content** (concepts)
- Context engineering
- Agent loops
- Guardrail patterns
- Security principles

**Version-Specific Content** (implementation)
- Claude setup instructions
- Codex configuration
- MCP server examples
- API syntax

**Update protocol:**
1. Tool update detected
2. Version-specific content flagged
3. Conceptual content verified still valid
4. Implementation examples updated
5. Learner notification if they're mid-module

---

## Security Architecture

### Security as Default

Security is not a separate advanced module—it's embedded in every level:

- **Level 1:** Understanding model limitations
- **Level 2:** Safe file permissions, review before execution
- **Level 3:** Input validation, tool allowlists
- **Level 4:** Threat modeling, isolation, audit logs

**Instruction file implication:**
Every lesson must include a security consideration, even if it's 
"This operation is read-only and safe to execute."

---

## Platform Boundaries

### What This Platform Teaches
- AI operation and orchestration
- Agentic system design
- Practical implementation with existing tools
- Security and evaluation

### What This Platform Does NOT Teach
- Machine learning theory
- Model training
- Academic AI/ML research
- General programming (assumed basic competency)
- Specific business domain knowledge

---

## Success Metrics

### Learner Success = Building Capability

A learner has succeeded when they can:
1. Install and configure a terminal agent
2. Create effective project instructions
3. Build a multi-step AI workflow
4. Implement human approval gates
5. Evaluate their system
6. Identify and mitigate security risks
7. Deploy a working AI-enhanced application

**Not:** completing 100% of lessons
**But:** shipping a secure agentic system
```

**Design notes:**
- Captures "why" behind structure
- Defines clear boundaries
- Establishes update protocols
- Links architecture to learner outcomes

---

## 4. CURRICULUM.md Structure

### Purpose
Governs content structure, learning progression, and curriculum integrity.

### Architecture

```markdown
# Curriculum Governance

## Curriculum Integrity Principles

### 1. Progressive Complexity
Each level builds on previous foundations.

**Adding new content checklist:**
- [ ] Which level does this serve?
- [ ] What are its prerequisites?
- [ ] What capability does it unlock?
- [ ] Where does it fit in the dependency graph?

### 2. Dual-Platform Support
Every lesson must work for both Claude and Codex users.

**Implementation requirement:**
- Conceptual explanation (platform-neutral)
- Claude-specific instructions
- Codex-specific instructions
- Note any tool-specific limitations

### 3. Practical First
Theory serves practice, not the other way around.

**Content test:**
"Can a learner immediately apply this to a real project?"
If no → revise or move to supplementary reading.

---

## Learning Path Structure

### Path 0: Orientation (Mandatory Foundation)
- **Duration:** 2-3 hours
- **Outcome:** Terminal agent installed, first task completed
- **Success gate:** Complete one modification to a real project

### Path 1: AI User (Level 1)
- **Duration:** 6-8 hours
- **Modules:** 4
- **Outcome:** Understand models, craft effective prompts
- **Success gate:** Design a research-and-verification workflow

### Path 2: AI Operator (Level 2)
- **Duration:** 10-12 hours
- **Modules:** 5
- **Outcome:** Configure agent workspace with instructions, memory, skills
- **Success gate:** Create a functioning AI workspace configuration

### Path 3: Workflow Builder (Level 3)
- **Duration:** 15-20 hours
- **Modules:** 9
- **Outcome:** Build monitored, tool-connected workflows
- **Success gate:** Ship a complete workflow with approval gates

### Path 4: Agentic System Designer (Level 4)
- **Duration:** 20-25 hours
- **Modules:** 13
- **Outcome:** Design secure multi-agent architectures
- **Success gate:** Design and evaluate an agentic system

### Capstone: Builder
- **Duration:** 15-25 hours
- **Outcome:** Deploy a complete AI-native application
- **Success gate:** Live deployed system with security review

**Total curriculum:** ~70-95 hours

---

## Module Addition Protocol

When adding a new module:

### 1. Proposal
- Learning outcome
- Target level
- Prerequisites
- Duration estimate
- Reusable asset it produces

### 2. Dependency Check
- What must learners know first?
- What does this unlock later?
- Can it be completed independently?

### 3. Content Requirements
- Follows standard lesson structure (see LESSONS.md)
- Includes both Claude and Codex implementations
- Contains security consideration
- Provides evaluation method
- Generates reusable template

### 4. Integration
- Update curriculum map
- Add to appropriate learning path
- Update diagnostic to recognize this capability
- Cross-link related lessons and patterns

---

## Content Removal Protocol

Before removing any module:
- Identify dependent modules
- Check pattern library references
- Verify no broken prerequisite chains
- Update diagnostic questions
- Archive rather than delete (for reference)

---

## Concept Comparison Lessons

Critical comparison lessons that must exist:

- [ ] Chat interface vs. terminal agent
- [ ] Prompting vs. context engineering  
- [ ] Instruction file vs. memory
- [ ] Skill vs. prompt
- [ ] Workflow vs. agent
- [ ] MCP vs. direct API
- [ ] MCP vs. A2A
- [ ] RAG vs. memory
- [ ] Reflection vs. evaluation
- [ ] Guardrail vs. human approval

**Purpose:** Prevent conceptual confusion

---

## Curriculum Maintenance

### Quarterly Review
- Verify tool compatibility
- Check for new patterns to incorporate
- Identify gaps in progression
- Review learner completion data
- Update duration estimates

### Tool Update Response
When Claude or Codex releases major updates:
1. Identify affected lessons
2. Test all implementations
3. Update version-specific content
4. Preserve conceptual content
5. Notify in-progress learners

---

## Curriculum Extensions

Future curriculum growth areas (not MVP):

### Advanced Paths
- Multi-modal agent systems
- Production monitoring and operations
- Team and organizational AI workflows
- Domain-specific applications (research, content, analysis)

### Specialized Modules
- Voice and audio agents
- Visual understanding agents
- Long-running autonomous agents
- Agent-to-agent negotiation

**Addition criteria:**
- Demonstrates new capability
- Builds on Level 4 foundation
- Maintains security-first approach
- Provides clear practical value
```

**Design notes:**
- Protects curriculum integrity
- Defines clear processes for changes
- Maintains quality standards
- Plans for evolution

---

## 5. LESSONS.md Structure

### Purpose
Standardizes lesson authoring to ensure consistent learning experience.

### Architecture

```markdown
# Lesson Authoring Standards

## Standard Lesson Template

Every lesson must follow this structure:

### 1. Outcome Statement
**Format:** "By the end of this lesson, you will be able to [specific capability]"

**Quality criteria:**
- Describes a capability, not just knowledge
- Measurable and verifiable
- Achievable in lesson timeframe
- Directly relevant to learner level

**Examples:**
✅ "Build a skill that preserves context across sessions"
✅ "Implement a human approval gate in a workflow"
❌ "Learn about context windows" (too vague)
❌ "Understand everything about MCP" (not bounded)

---

### 2. Why It Matters
**Purpose:** Establish practical need before introducing solution

**Structure:**
- Describe a real workflow problem
- Show the pain point clearly
- Connect to learner's current level
- Preview how this concept solves it

**Length:** 2-3 paragraphs

**Example:**
"You've successfully prompted Claude to analyze a document. But 
tomorrow, you'll need to analyze another document the same way. 
You could copy the prompt again, but now you're maintaining multiple 
versions. If you refine the approach, you need to update it everywhere.

This is the problem skills solve..."

---

### 3. Mental Model
**Purpose:** Build intuition before technical detail

**Requirements:**
- Plain language explanation
- Visual diagram when helpful
- Analogy or metaphor when appropriate
- 3-5 sentences maximum

**Example:**
"A skill is like a specialized mini-program you teach your AI assistant. 
Instead of explaining the same process repeatedly, you define it once. 
The AI can then apply that skill whenever the situation matches."

[Simple diagram showing: Prompt → Skill → Reusable capability]

---

### 4. How It Works
**Purpose:** Technical explanation of the concept

**Structure:**
- Core mechanism
- Key components
- Execution flow
- Important constraints
- Edge cases

**Requirements:**
- Technically accurate
- Accessible to target level
- Includes specific examples
- Notes limitations

**Length:** 4-8 paragraphs with code/config examples

---

### 5. Claude Implementation
**Purpose:** Specific instructions for Claude users

**Must include:**
- Exact commands or configuration
- File locations
- Syntax examples
- Expected behavior
- Common errors

**Format:**
```markdown
## In Claude Desktop / Claude Code

[Specific instructions]

**Configuration example:**
[Code block with actual syntax]

**Expected result:**
[What learner should see]
```

---

### 6. Codex Implementation  
**Purpose:** Equivalent instructions for Codex users

**Must include:**
- Exact commands or configuration
- File locations
- Syntax examples
- Expected behavior
- Common errors
- Notes on any differences from Claude approach

**Format:** Same structure as Claude implementation

---

### 7. Practical Example
**Purpose:** Show the concept in realistic use

**Requirements:**
- Complete working example
- Realistic scenario
- Clear input and output
- Annotated to explain key parts

**Structure:**
- Setup context
- Show the implementation
- Demonstrate execution
- Show the result
- Explain why it works

**Length:** One complete scenario

---

### 8. Common Failure Mode
**Purpose:** Prevent typical mistakes

**Format:**
**What learners often do wrong:**
[Description of common mistake]

**Why it fails:**
[Explanation]

**How to avoid it:**
[Correct approach]

**Must address:**
- Most frequent beginner error
- Conceptual misunderstanding
- Implementation mistake

---

### 9. Practice Exercise
**Purpose:** Immediate application

**Requirements:**
- Clearly defined task
- Uses learner's own environment
- Takes 5-15 minutes
- Produces verifiable output
- Builds on lesson content

**Structure:**
```markdown
## Practice: [Task Name]

**Setup:**
[What learner needs ready]

**Task:**
[Step-by-step instructions]

**Success criteria:**
[How to know it worked]

**Stretch goal:** (optional)
[Advanced variation]
```

---

### 10. Verification
**Purpose:** Confirm learning

**Types:**
1. **Knowledge check** (quiz questions)
2. **Output verification** (specific result to produce)
3. **Self-assessment** (rubric)

**Requirements:**
- Directly tests lesson outcome
- Provides immediate feedback
- Includes correct answers/examples
- Takes <5 minutes

---

### 11. Key Takeaway
**Purpose:** Crystallize the lesson

**Format:**
Single paragraph (3-4 sentences) summarizing:
- Core concept
- When to use it
- Primary benefit
- Main caution

---

### 12. Reusable Asset
**Purpose:** Give learner something to keep

**Must provide ONE of:**
- Prompt template
- Configuration file
- Skill definition
- Instruction snippet
- Architecture diagram
- Checklist
- Evaluation rubric
- Decision framework

**Format:**
```markdown
## Your [Asset Name]

[Complete, copy-ready template]

**How to use:**
[Brief instructions]

**Customize by:**
[What to adapt for their needs]
```

---

## Lesson Metadata

Every lesson must declare:

```yaml
lesson_id: "unique-identifier"
title: "Lesson Title"
level: 1-4
path: "Path Name"
duration_minutes: 30
prerequisites: ["lesson-id-1", "lesson-id-2"]
capabilities_unlocked: ["capability-name"]
reusable_asset_type: "template/config/skill/etc"
```

---

## Writing Style Guide

### Voice and Tone
- **Direct and practical:** "You will build" not "One might consider building"
- **Encouraging:** Assume learner will succeed
- **Honest:** Acknowledge complexity and limitations
- **Confident:** Don't hedge with "usually" or "might"

### Technical Precision
- Use exact terminology consistently
- Define terms on first use
- Link to glossary for complex concepts
- Distinguish between tool-specific and universal concepts

### Code and Configuration
- Always provide complete examples
- Annotate non-obvious lines
- Show both correct and incorrect versions
- Include expected output

### Accessibility
- Alt text for all diagrams
- Text description before visual
- No color-only information
- Clear heading hierarchy

---

## Quality Checklist

Before publishing a lesson:

- [ ] Outcome is specific and measurable
- [ ] Practical need is clearly established
- [ ] Mental model is clear and accurate
- [ ] Technical explanation is complete
- [ ] Both Claude AND Codex implementations included
- [ ] Example is realistic and complete
- [ ] Common failure mode identified
- [ ] Practice exercise is well-defined
- [ ] Verification tests the outcome
- [ ] Takeaway crystallizes the concept
- [ ] Reusable asset is complete and useful
- [ ] Metadata is accurate
- [ ] All links work
- [ ] Diagrams have alt text
- [ ] Security consideration included
- [ ] Duration estimate is realistic

---

## Lesson Length Guidelines

**Target ranges:**
- Level 1-2 lessons: 15-25 minutes
- Level 3 lessons: 25-35 minutes  
- Level 4 lessons: 30-45 minutes
- Comparison lessons: 20-30 minutes

**If over target:**
- Split into two lessons
- Move detail to reference documentation
- Reduce example complexity
- Move advanced content to stretch goals

---

## Cross-Referencing

### Link to Related Content
Every lesson should reference:
- **Prerequisites:** "Before this lesson, complete..."
- **Related patterns:** "This concept appears in [pattern name]"
- **Next steps:** "After mastering this, explore..."
- **Tools:** "You can practice this with [tool name]"

### Link Format
- Relative links for internal content
- Clear link text (not "click here")
- Optional badges for content type (🎓 lesson, 📐 pattern, 🛠️ tool)

---

## Updating Existing Lessons

### Minor Updates (no review needed)
- Typo fixes
- Clarifying existing content
- Updating tool syntax for new versions
- Adding missing alt text

### Major Updates (requires review)
- Changing learning outcome
- Restructuring content
- Adding/removing prerequisites  
- Changing reusable asset
- Altering practice exercise

### Deprecation
If a lesson becomes obsolete:
1. Mark as deprecated
2. Provide replacement lesson link
3. Archive content
4. Update curriculum map
5. Redirect learners mid-path
```

**Design notes:**
- Ensures consistency across all content
- Makes quality measurable
- Streamlines content creation
- Maintains learner experience

---

## 6. PATTERNS.md Structure

### Purpose
Defines how patterns are documented in the reference library.

### Architecture

```markdown
# Pattern Library Standards

## Pattern as Architectural Unit

A pattern is a reusable solution to a recurring agentic system design problem.

**Patterns are NOT:**
- Step-by-step tutorials (those are lessons)
- Code libraries (those are implementations)
- General best practices (those are principles)

**Patterns ARE:**
- Architectural solutions
- Decision frameworks
- Implementation-agnostic designs
- Reusable across projects

---

## Standard Pattern Structure

### 1. Pattern Name
Clear, descriptive, memorable.

**Examples:**
- ✅ Supervisor-Worker Coordination
- ✅ Human-in-the-Loop Approval
- ✅ Progressive Context Assembly
- ❌ Making AI Better (vague)
- ❌ Pattern #7 (not descriptive)

### 2. Problem Statement
**Format:** "You need to [goal] but [constraint/challenge]"

**Example:**
"You need to process multiple independent tasks in parallel, but you 
must aggregate and reconcile potentially conflicting results from 
different agents."

### 3. Context
When this problem typically arises.

**Include:**
- System characteristics
- Scale considerations
- Domain examples

### 4. Solution Architecture

**Components:**
- Architectural diagram (Mermaid)
- Key components and their roles
- Information flow
- State management
- Coordination mechanism

**Must show:**
- What communicates with what
- What state is shared vs. isolated
- Where decisions happen
- Where human oversight occurs

### 5. When to Use This Pattern

**Provide specific indicators:**
- System characteristics that call for this
- Problem types it solves well
- Scale at which it becomes valuable

**Example:**
"Use supervisor-worker when:
- You have 3+ specialized subtasks
- Tasks can be planned in advance
- Subtask outputs need synthesis
- You need centralized progress monitoring"

### 6. When NOT to Use This Pattern

**Equally important as "when to use"**

**Provide specific anti-indicators:**
- Situations where it adds unnecessary complexity
- Alternative simpler patterns
- Scale at which it becomes counterproductive

**Example:**
"Don't use supervisor-worker when:
- You have only 1-2 subtasks (use simple chaining)
- Tasks are deeply interdependent (use single agent)
- Coordination overhead exceeds task complexity"

### 7. Implementation Components

**Not full code, but architectural components:**

#### Inputs
- What the pattern receives
- Format and structure
- Validation requirements

#### Outputs  
- What the pattern produces
- Format and structure
- Quality criteria

#### State
- What state is maintained
- Where state is stored
- State transitions

#### Coordination Mechanism
- How components communicate
- Synchronization points
- Conflict resolution

### 8. Execution Flow

**Step-by-step architectural sequence:**

```
1. [Component A] receives [input]
2. [Component A] validates [criteria]
3. [Component A] invokes [Component B] with [data]
4. [Component B] performs [action]
5. [Component B] returns [result] to [Component A]
...
```

### 9. Failure Modes

**Common ways this pattern can fail:**

For each failure mode:
- **What fails:** Description
- **Symptoms:** How to detect it
- **Cause:** Why it happens
- **Mitigation:** How to prevent it

**Example:**
**Failure: Infinite supervisor loop**
- Symptoms: Supervisor keeps creating new tasks
- Cause: Completion criteria not well-defined
- Mitigation: Set maximum task count and time limit

### 10. Security Considerations

**Pattern-specific security concerns:**

- Isolation boundaries
- Permission requirements
- Data exposure risks
- Attack surface
- Audit requirements

**Must address:**
- What could go wrong if compromised
- How to minimize risk
- What to monitor

### 11. Evaluation Method

**How to assess whether this pattern is working:**

- Success metrics
- Performance indicators
- Quality measures
- Monitoring points

**Example:**
"Evaluate supervisor-worker by:
- Task completion rate
- Time to completion vs. sequential baseline
- Result quality (accuracy of synthesis)
- Supervisor overhead (planning + coordination cost)
- Worker utilization (are workers idle?)"

### 12. Minimal Implementation

**Simplest viable version:**

Show the pattern stripped to essentials using pseudocode or 
architecture notation.

**Purpose:** 
- Clarify core mechanism
- Distinguish essential from optional
- Provide starting point

### 13. Claude Implementation Notes

**Claude-specific considerations:**

- How to implement with Claude's capabilities
- Relevant Claude features
- Configuration approach
- Example structure

**Not:** Full code
**But:** Architectural guidance for Claude implementation

### 14. Codex Implementation Notes

**Codex-specific considerations:**

- How to implement with Codex's capabilities  
- Relevant Codex features
- Configuration approach
- Example structure
- Key differences from Claude approach

### 15. Variations

**Common pattern variations:**

- When you'd use each variation
- What changes architecturally
- Trade-offs

**Example:**
"Supervisor-Worker variations:
- **Static worker pool:** Workers defined upfront
  - Pro: Simpler coordination
  - Con: Less flexible
- **Dynamic worker creation:** Supervisor spawns workers as needed
  - Pro: Adapts to workload
  - Con: More complex state management"

### 16. Related Patterns

**Patterns that:**
- Work well in combination
- Solve adjacent problems
- Are alternatives
- Build on this pattern

**Format:**
- **[Pattern Name]:** Relationship description

**Example:**
- **Human-in-the-Loop:** Often combined—supervisor escalates to human
- **Prompt Chaining:** Simpler alternative for sequential tasks
- **Parallel Delegation:** Same concurrency concept, different coordination

### 17. Real-World Examples

**2-3 concrete scenarios where this pattern applies:**

- Research synthesis (multiple specialized researchers + synthesizer)
- Code review (parallel reviewers + coordinator)
- Content production (outliner + writers + editor)

**For each:**
- Problem context
- How pattern solves it
- Key adaptations

### 18. References

**Links to:**
- Related lessons
- Academic papers (if applicable)
- Claude/Codex documentation
- External resources

---

## Pattern Metadata

```yaml
pattern_id: "unique-identifier"
name: "Pattern Name"
category: "reasoning/coordination/safety/knowledge"
complexity: "beginner/intermediate/advanced"
related_level: 3 # which curriculum level introduces this
combines_with: ["pattern-id-1", "pattern-id-2"]
alternatives: ["pattern-id-3"]
```

---

## Pattern Categories

### Reasoning Patterns
How agents think through problems:
- Decomposition
- Plan-and-Execute
- Reflection
- Generate-and-Evaluate
- Tree Search
- Hypothesis Testing

### Coordination Patterns  
How agents work together:
- Supervisor-Worker
- Sequential Delegation
- Parallel Delegation
- Hierarchical Agents
- Specialist Teams

### Knowledge Patterns
How agents access information:
- Retrieval-Augmented Generation
- Progressive Context Assembly
- Memory Management
- Multi-Source Synthesis

### Safety Patterns
How systems stay secure:
- Human-in-the-Loop
- Guardrails
- Sandboxing
- Least Privilege
- Audit Logging

### Workflow Patterns
How work progresses:
- Prompt Chaining
- Routing
- State Machines
- Event-Driven Execution
- Retry and Fallback

---

## Pattern Relationships

### Composition
Patterns that naturally combine:
- Supervisor-Worker + Human-in-the-Loop
- RAG + Reflection
- Routing + Fallback

### Alternatives
Patterns solving similar problems:
- Supervisor-Worker OR Prompt Chaining
- Reflection OR Human Evaluation
- Memory OR RAG

### Prerequisites
Patterns requiring other patterns:
- Hierarchical Agents → requires Supervisor-Worker
- Dynamic Routing → requires basic Routing

---

## Pattern Lifecycle

### Proposal
New pattern candidates must demonstrate:
- Recurring problem it solves
- Distinct from existing patterns
- Architectural clarity
- Practical value

### Review
Pattern review checklist:
- [ ] Problem statement is clear
- [ ] Solution is architecture-level (not code)
- [ ] "When NOT to use" is honest
- [ ] Failure modes identified
- [ ] Security considered
- [ ] Both Claude and Codex guidance provided
- [ ] Related patterns linked
- [ ] Real examples included

### Evolution
Patterns may:
- Split into variations
- Merge if too similar
- Deprecate if superseded
- Update as tools evolve

---

## Pattern Library Navigation

### Primary Navigation
- **By Category:** Browse reasoning, coordination, safety, etc.
- **By Level:** Find patterns appropriate to learner level
- **By Use Case:** "I want to..." → suggested patterns
- **By Combination:** Patterns that work together

### Search and Filter
- Text search across all patterns
- Filter by complexity
- Filter by tool (Claude/Codex specific)
- Filter by domain (research/coding/content)

### Pattern Comparison
Side-by-side comparison view for alternative patterns:
- Problem overlap
- Key differences
- When to choose each
- Complexity comparison
- Combined usage

---

## Quality Standards

### Clarity
- Diagrams are essential
- Examples are concrete
- Terminology is consistent
- Jargon is defined

### Completeness
- All 18 sections present
- Both when/when-not provided
- Security addressed
- Failures documented

### Honesty  
- Limitations acknowledged
- Complexity not hidden
- Alternatives presented
- Trade-offs explicit

### Practical Value
- Can be implemented
- Addresses real problems
- Clear success criteria
- Reusable across domains
```

**Design notes:**
- Patterns are architectural, not code tutorials
- "When NOT to use" prevents pattern overuse
- Structure enables comparison and combination
- Category system aids navigation

---

## 7. SECURITY.md Structure

### Purpose
Embed security requirements throughout the project.

### Architecture

```markdown
# Security Requirements and Standards

## Security Philosophy

Security is not an advanced topic—it's a default requirement at every level.

**Core principle:** 
Every lesson, pattern, and tool must include security consideration.

---

## Threat Model

### Risks We Address

1. **Prompt Injection**
   - Direct injection via user input
   - Indirect injection via retrieved content
   - Cross-context injection

2. **Data Exposure**
   - Accidental logging of sensitive data
   - Context leakage across sessions
   - Unauthorized data access

3. **Unauthorized Actions**
   - Uncontrolled tool execution
   - Privilege escalation
   - Unintended state modification

4. **Resource Exhaustion**
   - Runaway loops
   - Excessive API calls
   - Unbounded costs

5. **Supply Chain**
   - Untrusted MCP servers
   - Malicious plugins
   - Compromised dependencies

---

## Security by Level

### Level 1: AI User
**Security concepts:**
- Understanding model limitations
- Recognizing hallucinations
- Verifying outputs
- Protecting sensitive prompts

**Required lesson elements:**
- Don't put secrets in prompts
- Verify before trusting
- Understand probabilistic nature

### Level 2: AI Operator  
**Security concepts:**
- File permissions
- Review before execution
- Sensitive data in context
- Instruction file security

**Required lesson elements:**
- Read-only vs. write access
- Reviewing diffs
- Keeping secrets out of instructions
- Sandboxed testing

### Level 3: Workflow Builder
**Security concepts:**
- Input validation
- Tool allowlists
- Rate limiting
- Audit logging

**Required lesson elements:**
- Validating tool inputs
- Limiting tool scope
- Monitoring execution
- Human approval gates

### Level 4: Agentic System Designer
**Security concepts:**
- Threat modeling
- Isolation boundaries
- Least privilege
- Defense in depth

**Required lesson elements:**
- Complete threat model
- Secure architecture patterns
- Penetration testing
- Incident response

---

## Mandatory Security Checkpoints

### Every Lesson Must Address:
"What could go wrong with this capability?"

**If the lesson introduces:**
- **Context/Memory:** How is sensitive data protected?
- **Tools/MCP:** What permissions are required? How are they limited?
- **Automation:** What approval gates exist?
- **Multi-agent:** How are agents isolated?
- **External data:** How is it validated?

### Every Pattern Must Include:
- **Attack surface:** What could be exploited?
- **Isolation:** What boundaries exist?
- **Validation:** What inputs are checked?
- **Monitoring:** What is logged?
- **Failure security:** What happens if compromised?

### Every Tool Must Implement:
- **Input sanitization**
- **Output validation**  
- **Permission checks**
- **Rate limiting**
- **Audit logging**

---

## Secure Examples Policy

### All Example Code Must:
- Use placeholder secrets, never real ones
- Demonstrate input validation
- Show permission checking
- Include error handling
- Limit scope appropriately

### Examples Must NOT:
- Execute arbitrary commands
- Access real production systems
- Contain actual API keys
- Connect to unvalidated external services
- Demonstrate vulnerabilities without mitigation

### When Teaching Vulnerabilities:
- Explain the vulnerability conceptually
- Show the secure pattern
- Don't provide exploit code
- Demonstrate detection methods

---

## Security Review Checklist

Before publishing any content:

### Context and Data
- [ ] No real secrets or credentials
- [ ] Sensitive data handling explained
- [ ] Context boundaries defined
- [ ] Data retention addressed

### Permissions and Access
- [ ] Principle of least privilege applied
- [ ] Permission model explained
- [ ] Allowlists used over blocklists
- [ ] Privilege escalation prevented

### Validation
- [ ] Input validation demonstrated
- [ ] Output validation demonstrated
- [ ] Tool arguments validated
- [ ] External data sanitized

### Monitoring and Audit
- [ ] Relevant actions logged
- [ ] Audit trail preserved
- [ ] Monitoring points identified
- [ ] Alerting criteria defined

### Human Oversight
- [ ] Approval gates for risky actions
- [ ] Human override capability
- [ ] Escalation paths defined
- [ ] Kill switch available

### Failure Modes
- [ ] Security failure modes identified
- [ ] Safe failure behavior defined
- [ ] Recovery procedures included
- [ ] Incident response mentioned

---

## Platform Security Requirements

### Content Management
- Version control all content
- Review all contributions
- Audit trail for changes
- Rollback capability

### User Data
- Minimal data collection
- Clear data retention policy
- No tracking of lesson content
- Progress data encrypted

### Interactive Tools
- Run in sandboxed environment
- No execution of user code server-side
- Validate all inputs
- Rate limit requests
- Audit all generations

### Community Features (Future)
- Content moderation
- Reputation system
- Spam prevention
- Abuse reporting

---

## Security Incident Response

### If Vulnerability Discovered:

1. **Immediate:** Remove vulnerable content
2. **Assess:** Determine scope and impact
3. **Notify:** Inform affected learners
4. **Fix:** Deploy corrected content
5. **Review:** Update security checklist
6. **Learn:** Document for future prevention

### If Security Mistake in Lesson:

1. **Flag:** Mark lesson for review
2. **Temporary:** Add warning banner
3. **Fix:** Correct the issue
4. **Notify:** Update in-progress learners
5. **Verify:** Security review before republish

---

## Security Evolution

### Regular Security Reviews
- Quarterly audit of all lessons
- Update threat model as tools evolve
- Incorporate new attack patterns
- Review and update examples

### Security Updates
When new vulnerability classes emerge:
1. Assess impact on curriculum
2. Add to threat model
3. Update relevant lessons
4. Add to security review checklist
5. Create pattern if broadly applicable

---

## Security Resources

### For Learners
- Security checklist (generated per project)
- Threat modeling template
- Common vulnerability patterns
- Secure configuration examples

### For Contributors
- Security review checklist
- Example security considerations
- Vulnerability disclosure process
- Security writing guidelines
```

**Design notes:**
- Makes security non-negotiable
- Embeds security at every level
- Provides concrete checklists
- Handles security evolution

---

## 8. AGENTS.md Structure (Root Level)

### Purpose
Universal agent instructions compatible with Claude, Codex, and future tools.

### Architecture

```markdown
# Universal Agent Instructions

## Project Identity

This is a learning platform that teaches agentic AI system design.

**Mission:** Transform learners from AI users to agentic system designers.

**Core values:**
- Practical over theoretical
- Secure by default
- Progressive complexity
- Platform-neutral concepts
- Learning by building

---

## Project Structure

```
/
├── .claude/          # Claude-specific instructions
├── content/
│   ├── lessons/      # Curriculum content
│   ├── patterns/     # Pattern library
│   └── tools/        # Interactive tools
├── platform/         # Application code
└── docs/            # Extended documentation
```

---

## Agent Capabilities Required

### Read Access
- All content in `content/` directory
- Architecture documentation
- Pattern library
- Lesson templates

### Write Access (with review)
- Content creation and editing
- Pattern documentation
- Template generation
- Configuration files

### Prohibited Actions
- Never execute user-submitted code
- Never access real production systems
- Never include real credentials
- Never modify security policies without human approval

---

## Working Principles

### 1. Progressive Disclosure
Content must serve learners at specific levels. Don't introduce 
advanced concepts in beginner lessons.

### 2. Dual Platform Support
Every implementation must work for both Claude and Codex users.

### 3. Security by Default
Every capability must address "what could go wrong?"

### 4. Practical Application
Every lesson must produce something immediately useful.

---

## Content Standards

### Lessons
Follow the 12-part structure defined in `.claude/LESSONS.md`

**Every lesson must include:**
- Clear learning outcome
- Practical motivation
- Both Claude and Codex implementations
- Security consideration
- Reusable asset

### Patterns
Follow pattern card structure defined in `.claude/PATTERNS.md`

**Every pattern must include:**
- Problem and solution
- When to use AND when NOT to use
- Failure modes
- Security considerations
- Implementation guidance for both tools

### Examples
All examples must:
- Be executable and tested
- Use placeholder credentials
- Demonstrate security best practices
- Work on common platforms (macOS, Linux, Windows where applicable)

---

## Response Protocol

When asked to create or modify content:

1. **Identify scope:**
   - Which learner level?
   - Lesson, pattern, or tool?
   - Which learning path?

2. **Check standards:**
   - Review relevant `.claude/` instruction file
   - Verify structure requirements
   - Confirm security requirements

3. **Verify prerequisites:**
   - What must learners know first?
   - Are dependencies clearly stated?

4. **Consider both platforms:**
   - Does this work in Claude?
   - Does this work in Codex?
   - Are differences noted?

5. **Include security:**
   - What could go wrong?
   - How is it mitigated?
   - What should be monitored?

6. **Produce reusable asset:**
   - What can the learner take away?
   - Is it immediately useful?
   - Is it properly formatted?

---

## Quality Gates

Before completing any content creation:

- [ ] Follows standard structure
- [ ] Appropriate for learner level
- [ ] Works for both Claude and Codex
- [ ] Includes security consideration
- [ ] Provides reusable asset
- [ ] Links to related content
- [ ] No real credentials or secrets
- [ ] Tested and verified
- [ ] Metadata complete

---

## Collaboration Protocol

### When Uncertain
Ask specifically:
- "Which learner level should this serve?"
- "Should this be a lesson or a pattern?"
- "What's the security implication?"
- "How does this differ between Claude and Codex?"

### When Proposing Changes
Explain:
- Rationale for the change
- Impact on learners
- Affected dependencies
- Security implications

### When Escalating
Clearly identify:
- What decision needs human judgment
- What the options are
- What you recommend and why

---

## Content Maintenance

### Regular Updates
- Tool version compatibility
- Link validation
- Example testing
- Security review

### Deprecation
When content becomes obsolete:
- Mark as deprecated
- Provide replacement
- Update navigation
- Archive for reference

---

## References

**Project-specific instructions:**
- `.claude/MAIN.md` - Primary Claude instructions
- `.claude/ARCHITECTURE.md` - Design decisions
- `.claude/CURRICULUM.md` - Learning structure
- `.claude/LESSONS.md` - Lesson standards
- `.claude/PATTERNS.md` - Pattern library standards
- `.claude/SECURITY.md` - Security requirements

**External documentation:**
- Claude documentation
- Codex documentation
- MCP specification
- A2A protocol documentation
```

**Design notes:**
- Tool-agnostic where possible
- Points to specialized instructions
- Establishes clear boundaries
- Defines quality gates

---

## 9. Instruction File Coordination Architecture

### File Hierarchy and Precedence

```
AGENTS.md (root)
    ↓ (tool-specific refinement)
.claude/MAIN.md
    ↓ (specialized concerns)
    ├── ARCHITECTURE.md
    ├── CURRICULUM.md
    ├── LESSONS.md
    ├── PATTERNS.md
    └── SECURITY.md
```

### Read Order for Claude

1. **Start:** `AGENTS.md` (universal context)
2. **Refine:** `.claude/MAIN.md` (Claude-specific instructions)
3. **Consult as needed:** Specialized files based on task type

### Coordination Principles

**AGENTS.md provides:**
- Project identity
- Universal principles
- Prohibited actions
- Quality gates

**.claude/MAIN.md provides:**
- Claude-specific workflow
- Response protocol
- File navigation
- Escalation paths

**Specialized files provide:**
- Deep domain knowledge
- Detailed standards
- Comprehensive checklists
- Maintenance procedures

### Avoiding Redundancy

**Don't repeat:**
- Lesson structure (only in LESSONS.md)
- Pattern structure (only in PATTERNS.md)
- Security checklist (only in SECURITY.md)

**Do reference:**
- "See LESSONS.md for complete lesson structure"
- "Consult SECURITY.md for security review checklist"
- "Reference PATTERNS.md for pattern card format"

---

## 10. Instruction File Maintenance

### Update Triggers

**Update instruction files when:**
- Claude or Codex releases major updates
- New content patterns emerge
- Security requirements change
- Learner feedback reveals gaps
- Quality issues appear in content

### Update Process

1. **Identify affected files**
2. **Draft changes**
3. **Review for conflicts**
4. **Test with sample content**
5. **Update version metadata**
6. **Communicate to contributors**

### Version Tracking

Each instruction file should include:

```markdown
---
Version: 1.2.0
Last Updated: 2025-01-15
Changed: Added MCP security considerations
Effective: Immediate
---
```

---

## Summary: Complete Instruction Architecture

This instruction file system provides:

1. **Clear separation of concerns**
   - Universal vs. tool-specific
   - Conceptual vs. procedural
   - Strategic vs. tactical

2. **Progressive context loading**
   - Start broad (AGENTS.md)
   - Refine for tool (MAIN.md)
   - Deep dive as needed (specialized files)

3. **Maintainability**
   - Single source of truth per topic
   - Cross-referencing instead of duplication
   - Versioned and tracked

4. **Quality assurance**
   - Checklists for every content type
   - Security at every level
   - Consistent standards

5. **Scalability**
   - Easy to add new specialized files
   - Modular and composable
   - Clear extension points

**Result:** Claude (or any agent) can work effectively on this project with clear guidance, strong guardrails, and maintainable instructions.

---
