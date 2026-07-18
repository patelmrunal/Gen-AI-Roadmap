-- ============================================================================
-- Seed data — curriculum content from:
--   "GenAI Engineer — Phase-by-Phase Priority Guide"
--   "GenAI Engineer — YouTube Search & Channel Guide"
-- Run this ONCE after schema.sql. Re-running is safe (it wipes + re-inserts
-- curriculum tables only — never touches your logs/notes/progress).
-- ============================================================================

truncate table topics restart identity cascade;
truncate table parallel_tracks restart identity cascade;
delete from phases;

insert into phases (id, number, title, subtitle, week_range, is_critical) values
  (1, 1, 'Python for AI', 'Compressed foundations', 'Weeks 1–2', false),
  (2, 2, 'Math for AI', 'Intuition-only pass', 'Weeks 2–3', false),
  (3, 3, 'Machine Learning Fundamentals', 'The "do you get ML basics" checkpoint', 'Weeks 3–4', false),
  (4, 4, 'Deep Learning with PyTorch', 'Tensors, autograd, training loops', 'Weeks 4–6', false),
  (5, 5, 'Transformers & LLM Architecture', 'The most interview-critical phase', 'Weeks 6–9', true),
  (6, 6, 'LLM APIs & Prompt Engineering', 'Daily-driver skills of the job itself', 'Weeks 9–11', false),
  (7, 7, 'Retrieval-Augmented Generation (RAG)', 'The most tested practical skill', 'Weeks 11–15', true),
  (8, 8, 'Fine-Tuning & Model Customization', 'Lighter touch, decision-framework focus', 'Weeks 15–18', false),
  (9, 9, 'AI Agents & Multi-Agent Systems', 'The hottest current interview topic', 'Weeks 18–21', false),
  (10, 10, 'MLOps, Deployment & Getting Hired', 'Interview push', 'Weeks 21–24', false);

insert into parallel_tracks (title, description, sort_order) values
  ('Pattern-based DSA', 'Shift from kata volume to pattern practice (Neetcode-style: two pointers, sliding window, BFS/DFS, DP). Keep CodeWars going if you enjoy it, but Neetcode/LeetCode patterns are the priority — this is what technical screens actually sample from.', 1),
  ('Interview mechanics', 'Resume tailored per-JD, referrals over cold applications, rehearsed project walkthroughs (why this chunk size, why this vector DB, what you''d change at scale). A separate skill from building — practice it explicitly, out loud, every week.', 2);

-- ---------------------------------------------------------------------------
-- PHASE 1 · Python for AI
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(1,'master','Core Python: data types, control flow, functions, OOP, error handling','Baseline filter in almost every technical screen.','Python Full Course for Beginners freeCodeCamp','freeCodeCamp.org',1),
(1,'master','NumPy fundamentals: arrays, broadcasting, vectorized ops',null,'NumPy Full Tutorial for Beginners','freeCodeCamp.org (alt: Keith Galli)',2),
(1,'master','Pandas fundamentals: DataFrames, filtering, groupby',null,'Pandas Tutorial for Beginners Corey Schafer','Corey Schafer',3),
(1,'master','Git & GitHub workflow (commits, branches, PRs)',null,'Git and GitHub for Beginners Crash Course','freeCodeCamp.org',4),
(1,'moderate','Decorators & generators (recognize and read, don''t need to author complex ones)',null,'Python Decorators Tutorial Corey Schafer','Corey Schafer',5),
(1,'moderate','async/await (know the concept and basic syntax)',null,'Python Async Await Explained ArjanCodes','ArjanCodes',6),
(1,'moderate','Matplotlib (enough to plot eval results / training curves)',null,'Matplotlib Crash Course Traversy Media','Traversy Media',7),
(1,'drop','Building 5 CLI tools from scratch as a formal exercise',null,null,null,8),
(1,'drop','Deep async architecture / concurrency patterns',null,null,null,9),
(1,'drop','Advanced Pandas (multi-indexing, complex merges)',null,null,null,10);

-- ---------------------------------------------------------------------------
-- PHASE 2 · Math for AI
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(2,'master','Vectors & dot product intuition (why embeddings are vectors, why similarity = dot product)',null,'Essence of Linear Algebra 3Blue1Brown','3Blue1Brown',1),
(2,'master','Gradient descent intuition (why loss decreases, what a gradient represents)',null,'Gradient Descent Step by Step StatQuest','StatQuest with Josh Starmer',2),
(2,'master','Basic probability (Bayes'' theorem, distributions)',null,'Bayes Theorem Clearly Explained StatQuest','StatQuest with Josh Starmer',3),
(2,'moderate','Entropy & KL divergence — explain in one sentence why they matter for training/RLHF',null,'KL Divergence Explained Clearly','StatQuest (alt: Ritvikmath)',4),
(2,'moderate','Eigenvalues — know they relate to dimensionality reduction, not the full derivation',null,'Eigenvectors and Eigenvalues 3Blue1Brown','3Blue1Brown',5),
(2,'drop','Deriving equations by hand',null,null,null,6),
(2,'drop','Proving theorems',null,null,null,7),
(2,'drop','Watching the full 3Blue1Brown series end-to-end',null,null,null,8);

-- ---------------------------------------------------------------------------
-- PHASE 3 · Machine Learning Fundamentals
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(3,'master','Supervised vs unsupervised, train/val/test split, overfitting/underfitting','Interviewers'' "do you actually understand ML basics" checkpoint.','Machine Learning Course for Beginners freeCodeCamp','freeCodeCamp.org',1),
(3,'master','Logistic regression & decision trees (conceptually + in scikit-learn)',null,'Logistic Regression Clearly Explained StatQuest','StatQuest with Josh Starmer',2),
(3,'master','Model evaluation: precision, recall, F1, confusion matrix',null,'Precision Recall F1 Score Explained StatQuest','StatQuest with Josh Starmer',3),
(3,'moderate','Random forests, gradient boosting / XGBoost',null,'XGBoost Clearly Explained StatQuest','StatQuest with Josh Starmer',4),
(3,'moderate','K-means clustering',null,'K-means Clustering Clearly Explained StatQuest','StatQuest with Josh Starmer',5),
(3,'drop','Deep feature engineering mastery',null,null,null,6),
(3,'drop','Building all 3 suggested projects — build ONE lightweight version instead',null,null,null,7);

-- ---------------------------------------------------------------------------
-- PHASE 4 · Deep Learning with PyTorch
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(4,'master','PyTorch tensors, autograd, nn.Module','PyTorch fluency is assumed in every fine-tuning and model-building conversation.','PyTorch for Deep Learning Full Course freeCodeCamp','freeCodeCamp.org',1),
(4,'master','Full training loop: forward pass, loss, backward pass, optimizer step',null,'Neural Networks Zero to Hero Karpathy','Andrej Karpathy',2),
(4,'master','Conceptual understanding of why backpropagation works',null,'Backpropagation Explained Visually 3Blue1Brown','3Blue1Brown',3),
(4,'moderate','CNNs — know their purpose, skip deep mastery unless targeting multimodal roles',null,'Convolutional Neural Network Clearly Explained StatQuest','StatQuest with Josh Starmer',4),
(4,'moderate','RNN/LSTM — know *why* transformers replaced them (a very common interview question)',null,'LSTM Clearly Explained StatQuest','StatQuest with Josh Starmer',5),
(4,'drop','Deep GPU/CUDA optimization',null,null,null,6),
(4,'drop','Fine-grained batch norm / dropout tuning',null,null,null,7),
(4,'drop','Polishing a from-scratch NumPy neural net — do it once, don''t perfect it',null,'Neural Network from Scratch in Python','freeCodeCamp.org (alt: sentdex)',8);

-- ---------------------------------------------------------------------------
-- PHASE 5 · Transformers & LLM Architecture (most interview-critical)
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(5,'master','Self-attention & multi-head attention (be able to explain and sketch it)','Asked, in some form, in almost every GenAI interview.','Attention in Transformers Visually Explained 3Blue1Brown','3Blue1Brown',1),
(5,'master','Positional encoding, decoder-only architecture',null,'Attention Is All You Need Explained Yannic Kilcher','Yannic Kilcher',2),
(5,'master','Tokenization (BPE), KV cache, context windows',null,'Let''s Build the GPT Tokenizer Karpathy','Andrej Karpathy',3),
(5,'master','Scaling laws (conceptually)',null,'Scaling Laws for Neural Language Models Explained','Yannic Kilcher',4),
(5,'master','Build a mini-GPT following Karpathy''s "Let''s build GPT" — at least once, ideally twice',null,'Let''s Build GPT From Scratch Karpathy','Andrej Karpathy',5),
(5,'master','KV cache & context windows (inference mechanics)',null,'KV Cache Explained LLM Inference','AI Coffee Break with Letitia',6),
(5,'moderate','Encoder-decoder vs decoder-only history (BERT vs GPT)',null,'BERT vs GPT Architecture Explained','CodeEmporium',7),
(5,'moderate','Deep math from the original "Attention Is All You Need" paper',null,null,null,8);
-- Nothing to drop in this phase — too high-leverage to cut.

-- ---------------------------------------------------------------------------
-- PHASE 6 · LLM APIs & Prompt Engineering
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(6,'master','OpenAI / Anthropic SDK basics',null,'Anthropic Claude API Tutorial for Beginners','AI Jason',1),
(6,'master','Prompt patterns: zero-shot, few-shot, chain-of-thought, ReAct, structured/JSON output',null,'ChatGPT Prompt Engineering for Developers Andrew Ng','DeepLearning.AI',2),
(6,'master','Function calling',null,'OpenAI Function Calling Tutorial','Traversy Media',3),
(6,'master','Streaming responses, token limits, cost awareness','Every LLM-facing round touches at least one of these.',null,null,4),
(6,'moderate','Pick ONE of LangChain or LlamaIndex and go deep — just know the other exists',null,'LangChain Full Course freeCodeCamp','freeCodeCamp.org',5),
(6,'drop','Mastering both LangChain AND LlamaIndex',null,null,null,6),
(6,'drop','Building 3 separate small demo apps — build ONE combined app instead',null,null,null,7);

-- ---------------------------------------------------------------------------
-- PHASE 7 · Retrieval-Augmented Generation (RAG) — most tested practical skill
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(7,'master','Chunking strategies: semantic, recursive splitting, overlap','Your flagship portfolio project should live here.','RAG From Scratch LangChain','LangChain (official channel)',1),
(7,'master','Embeddings & cosine similarity',null,'Text Embeddings Explained for Beginners','freeCodeCamp.org',2),
(7,'master','Vector DB: Chroma (dev) + one cloud option like Pinecone',null,'ChromaDB Tutorial freeCodeCamp','freeCodeCamp.org',3),
(7,'master','Hybrid search (BM25 + semantic), re-ranking',null,'Hybrid Search RAG Explained James Briggs','James Briggs',4),
(7,'master','RAGAS evaluation',null,'RAGAS RAG Evaluation Tutorial for Beginners','AI Makerspace',5),
(7,'master','Full end-to-end pipeline: chunk → embed → store → retrieve → re-rank → generate',null,'Build a RAG Application Tech With Tim','Tech With Tim',6),
(7,'moderate','HyDE, query rewriting, contextual compression — implement a basic version',null,null,null,7),
(7,'drop','Mastering all 4 vector DBs (Chroma, Pinecone, Weaviate, pgvector)',null,null,null,8);

-- ---------------------------------------------------------------------------
-- PHASE 8 · Fine-Tuning & Model Customization
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(8,'master','LoRA / QLoRA — conceptually, plus ONE hands-on exercise with Unsloth',null,'Unsloth Fine-tuning Tutorial for Beginners','Unsloth AI (official channel)',1),
(8,'master','When to fine-tune vs. use RAG vs. just improve the prompt','A very commonly asked interview question.',null,null,2),
(8,'moderate','RLHF / DPO basics — explain how DPO differs from supervised fine-tuning',null,'Direct Preference Optimization Explained','Umar Jamil',3),
(8,'drop','Building a full RLHF pipeline',null,null,null,4),
(8,'drop','Model merging',null,null,null,5),
(8,'drop','Production fine-tuning infrastructure',null,null,null,6);

-- ---------------------------------------------------------------------------
-- PHASE 9 · AI Agents & Multi-Agent Systems
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(9,'master','ReAct loop (reason + act)',null,'ReAct Agents Explained LangChain','LangChain (official channel)',1),
(9,'master','Tool / function calling',null,'AI Agent Tool Use Tutorial AI Jason','AI Jason',2),
(9,'master','Basic agent memory patterns',null,null,null,3),
(9,'master','Build ONE real agent project using LangGraph — the most commonly discussed framework in 2026 interviews',null,'LangGraph Full Course freeCodeCamp','freeCodeCamp.org',4),
(9,'moderate','Know CrewAI / AutoGen exist and roughly how they differ from LangGraph',null,'CrewAI Tutorial for Beginners Sam Witteveen','Sam Witteveen',5),
(9,'drop','Deep multi-agent orchestration patterns',null,null,null,6),
(9,'drop','Self-reflection loop research implementations',null,null,null,7);

-- ---------------------------------------------------------------------------
-- PHASE 10 · MLOps, Deployment & Getting Hired
-- ---------------------------------------------------------------------------
insert into topics (phase_id, tier, title, note, youtube_query, youtube_channel, sort_order) values
(10,'master','FastAPI to wrap a model/pipeline as a REST API',null,'FastAPI Course for Beginners freeCodeCamp','freeCodeCamp.org',1),
(10,'master','Basic Docker (build + run a container)',null,'Docker Tutorial for Beginners freeCodeCamp','freeCodeCamp.org',2),
(10,'master','Deploy your RAG project and your Agent project with live demo links','Your GitHub and live demo links are what actually close interviews.','Deploy Machine Learning Model FastAPI Patrick Loeber','Patrick Loeber',3),
(10,'master','Resume tailored to exact JD keywords, GitHub portfolio polish',null,null,null,4),
(10,'master','Mock interviews — both technical (project deep-dive) and behavioral',null,null,null,5),
(10,'moderate','MLflow / Weights & Biases basics — enough to mention experiment tracking intelligently',null,'MLflow Tutorial freeCodeCamp','freeCodeCamp.org',6),
(10,'drop','Full CI/CD pipelines',null,null,null,7),
(10,'drop','Deep quantization internals (GGUF/GPTQ specifics)',null,'Model Quantization Explained Hugging Face','Hugging Face (official channel)',8),
(10,'drop','Model distillation',null,null,null,9);
