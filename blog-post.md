# Spec Kit入門：仕様駆動開発で作るTodoアプリ

## はじめに

「コードを書く前に仕様を書く」という言葉は聞いたことがあっても、実際にどうやって実践すればいいかわからない、という経験はありませんか？

今回は、GitHubが公開している **Spec Kit** というツールを使って、仕様駆動開発（Spec-Driven Development）を実践してみました。実際にシンプルなTodoアプリを作りながら、その過程で学んだことをまとめます。

## Spec Kitとは？

Spec Kitは、GitHubが提供する仕様駆動開発のためのツールキットです。従来の開発では「仕様 → 実装」という一方通行でしたが、Spec Kitでは仕様が**実行可能**になります。つまり、仕様そのものが実装を直接生成するという新しいアプローチです。

### 主な特徴

- **仕様ファースト**: 技術スタックを考える前に「何を作るか」「なぜ作るか」に集中
- **AIフレンドリー**: Claude、GitHub Copilot、Geminiなど主要なAIアシスタントに対応
- **構造化されたワークフロー**: `/specify` → `/plan` → `/tasks` → `/implement` という明確なステップ
- **Constitution（憲法）**: プロジェクトの原則とガイドラインを定義し、一貫性を保つ

## セットアップ

### 前提条件

- Python 3.11以上
- AIコーディングエージェント（Claude、Copilot、Geminiなど）
- Git

### インストール

```bash
# Spec Kit CLIをインストール（詳細は公式ドキュメント参照）
# 今回はすでにインストール済みと仮定

# プロジェクトを初期化
specify init todo-app --ai claude
```

これだけで、必要なディレクトリ構造とコマンドテンプレートが生成されます。

```
todo-app/
├── .claude/          # Claudeコマンド定義
│   └── commands/
├── .specify/         # Spec Kitテンプレート
│   ├── memory/
│   ├── scripts/
│   └── templates/
└── .git/            # Git リポジトリ
```

## ステップ1: 仕様を書く（/specify）

最初のステップは `/specify` コマンド。技術的な詳細は一切考えず、「何を作りたいか」だけを自然言語で記述します。

```bash
# スクリプトを実行して新しい機能ブランチを作成
.specify/scripts/bash/create-new-feature.sh --json "シンプルなTodoリストアプリケーション。タスクの追加、完了マーク、削除ができる。データはローカルストレージに保存する。"
```

すると、`specs/001-todo/spec.md` が生成され、以下のような構造化された仕様書が作成されます：

### 生成された仕様の主要セクション

1. **User Scenarios & Testing**: ユーザーストーリーと受け入れ条件
2. **Functional Requirements**: 機能要件（FR-001, FR-002...）
3. **Key Entities**: データモデルの概要
4. **Review Checklist**: 仕様の完全性チェック

### 重要なポイント：曖昧さの明示化

Spec Kitの優れた点は、曖昧な部分を `[NEEDS CLARIFICATION]` として明示的にマークすることです。例えば：

```markdown
- **FR-010**: System MUST support [NEEDS CLARIFICATION: What is the expected number of tasks to support? 10, 100, 1000?]
```

これにより、後で実装中に「あれ、これどうするんだっけ？」となることを防げます。

## ステップ2: 実装計画を立てる（/plan）

次は `/plan` コマンド。ここで初めて技術スタックを決定します。

```bash
.specify/scripts/bash/setup-plan.sh --json
```

### 技術的な決定事項

今回のTodoアプリでは、以下の技術スタックを選択しました：

- **言語**: JavaScript (ES6+), HTML5, CSS3
- **フレームワーク**: なし（Vanilla JS）
- **ストレージ**: Browser LocalStorage API
- **テスト**: 手動テスト
- **制約**: 依存関係ゼロ、50KB以下、オフライン動作

### Phase 0: リサーチ（research.md）

技術選定の理由を文書化します：

```markdown
## LocalStorage API Best Practices

**Decision**: Use localStorage API with JSON serialization

**Rationale**:
- Native browser API, no dependencies needed
- ~5-10MB storage capacity
- Persists across browser sessions

**Alternatives Considered**:
- IndexedDB: Too complex for simple array storage
- Backend API: Adds unnecessary complexity
```

このように、「なぜこの技術を選んだか」を明確に記録することで、後から見返したときに理解しやすくなります。

### Phase 1: 設計とコントラクト

以下のドキュメントを作成：

1. **data-model.md**: データ構造の定義
   ```javascript
   {
     id: "uuid-string",
     text: "Task description",
     completed: false,
     createdAt: 1696089600000
   }
   ```

2. **contracts/app-api.md**: API（関数）の仕様
   - `addTask(text): void`
   - `toggleTask(id): void`
   - `deleteTask(id): void`

3. **quickstart.md**: 手動テストの手順書

## ステップ3: 実装

設計が完了したら、いよいよコーディングです。今回は以下の3ファイルで構成：

### src/index.html

シンプルなHTML構造：

```html
<div class="container">
    <header>
        <h1>📝 Todo List</h1>
    </header>
    <div class="input-section">
        <form id="add-task-form">
            <input type="text" id="task-input" placeholder="新しいタスクを入力...">
            <button type="submit">追加</button>
        </form>
    </div>
    <div id="task-list"></div>
</div>
```

### src/styles.css

モダンなグラデーションデザイン：

```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.container {
    background: white;
    border-radius: 12px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}
```

### src/app.js

LocalStorageを使ったデータ永続化：

```javascript
const STORAGE_KEY = 'todos';

function loadTasks() {
    const json = localStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : [];
}

function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(text) {
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false,
        createdAt: Date.now()
    };
    const tasks = loadTasks();
    tasks.push(task);
    saveTasks(tasks);
    renderTasks();
}
```

## Spec Kitを使って感じたメリット

### 1. 思考の整理

コードを書く前に「本当に必要な機能は何か」を考える時間が取れました。結果として、無駄な機能を実装せずに済みました。

### 2. ドキュメントが自然に生成される

通常の開発では「後でドキュメント書こう」となりがちですが、Spec Kitでは仕様書、設計書、APIドキュメント、テスト手順書が開発プロセスの中で自然に生成されます。

### 3. 曖昧さの早期発見

`[NEEDS CLARIFICATION]` マーカーにより、「ここは決めてない」という部分が可視化されます。実装中に「どうしよう」と悩む時間が減りました。

### 4. AIとの協働がスムーズ

`.claude/commands/` に定義されたコマンドにより、AIアシスタントに明確な指示を出せます。「よくわからないけどとりあえずコード書いて」ではなく、構造化されたワークフローに沿って進められます。

## 学んだこと・注意点

### Constitution（憲法）の重要性

Spec Kitでは `.specify/memory/constitution.md` でプロジェクトの原則を定義できます。今回は簡単なプロジェクトなので使いませんでしたが、チーム開発や長期プロジェクトでは以下のような原則を定義すると良さそうです：

- コーディング規約
- テスト方針（TDD必須、など）
- パフォーマンス基準
- セキュリティ要件

### 仕様の粒度

最初は「何をどこまで書けばいいのか」迷いました。経験から言えることは：

- **Too Detailed**: 技術的実装まで書く → 柔軟性を失う
- **Too Vague**: 「良い感じに」のような表現 → 実装時に迷う
- **Just Right**: 「何ができるべきか」を明確に、「どう実装するか」は柔軟に

### Spec Kitが向いているプロジェクト

- ✅ 新規プロジェクト（白紙から始める）
- ✅ 複数人での開発（仕様共有が重要）
- ✅ 長期運用プロジェクト（ドキュメント整備が必要）
- ❌ 超高速プロトタイピング（仕様書く時間がもったいない）
- ❌ 既存プロジェクトへの後付け（構造が合わない可能性）

## 完成したTodoアプリの動作確認

### 基本機能

1. **タスクの追加**: テキストを入力してEnterキーまたは追加ボタン
2. **完了/未完了の切り替え**: チェックボックスまたは完了ボタンをクリック
3. **タスクの削除**: 削除ボタンをクリック
4. **データの永続化**: ブラウザを閉じても再開時に復元

### エラーハンドリング

- 空のタスクは追加できない（バリデーション）
- 500文字を超えるタスクは拒否
- LocalStorageが満杯の場合はエラーメッセージ表示

### パフォーマンス

- 1000個のタスクでもスムーズに動作
- ファイルサイズ合計: 約8KB（目標50KB以下を達成）

## まとめ

Spec Kitを使った仕様駆動開発は、特に以下のような場面で威力を発揮します：

1. **チームでの開発**: 仕様が明文化されるため、認識のズレが減る
2. **長期プロジェクト**: ドキュメントが整備されるため、後から見返しやすい
3. **AI支援開発**: 構造化されたプロンプトにより、AIとの協働がスムーズ

一方で、小規模なプロトタイプやすぐに捨てるコードには向いていません。「ちゃんと作るプロジェクト」にこそ価値があります。

### 次のステップ

Spec Kitにはまだ使っていない機能があります：

- `/tasks`: タスクの自動生成
- `/implement`: 実装の実行
- `/clarify`: 曖昧な部分の明確化
- `/analyze`: 一貫性チェック

これらを活用すれば、さらに効率的な開発が可能になるでしょう。

## リソース

- **Spec Kit GitHub**: https://github.com/github/spec-kit
- **ドキュメント**: https://github.github.com/spec-kit/
- **今回作成したTodoアプリ**: `todo-app/src/index.html` を開くだけで動作します

---

仕様駆動開発、興味があればぜひ試してみてください！