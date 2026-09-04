# Sample Markdown - Test File

This file tests all features of **Markdown Preview Pro Max**.

## 📝 Basic Formatting

This is **bold**, *italic*, ***bold italic***, ~~strikethrough~~, and `inline code`.

Here's a [link](https://example.com) and an emoji :rocket: :tada: :heart:

---

## 📋 Lists

### Unordered
- First item
  - Nested item
  - Another nested
- Second item
- Third item

### Ordered
1. First step
2. Second step
3. Third step

### Task List
- [x] Setup project structure
- [x] Implement markdown engine
- [ ] Add more features
- [ ] Publish to marketplace

---

## 📊 Table

| Feature | Status | Priority |
|:--------|:------:|:--------:|
| Syntax Highlighting | ✅ Done | High |
| Mermaid Diagrams | ✅ Done | High |
| KaTeX Math | ✅ Done | Medium |
| Task Lists | ✅ Done | Medium |
| Dynamic Themes | ✅ Done | High |

---

## 💻 Code Blocks

### JavaScript
```javascript
async function fetchData(url) {
  try {
    const response = await fetch(url);
    const data = await response.json();
    return data.map(item => ({
      id: item.id,
      name: item.name.toUpperCase(),
      active: Boolean(item.status)
    }));
  } catch (error) {
    console.error('Failed to fetch:', error);
    throw error;
  }
}
```

### Python
```python
from dataclasses import dataclass
from typing import List, Optional

@dataclass
class User:
    name: str
    email: str
    age: int
    roles: List[str]
    bio: Optional[str] = None

    def greet(self) -> str:
        return f"Hello, I'm {self.name}! 👋"

    @property
    def is_admin(self) -> bool:
        return "admin" in self.roles

users = [
    User("Alice", "alice@example.com", 30, ["admin", "user"]),
    User("Bob", "bob@example.com", 25, ["user"]),
]

for user in users:
    print(f"{user.greet()} - Admin: {user.is_admin}")
```

### Rust
```rust
use std::collections::HashMap;

fn word_count(text: &str) -> HashMap<&str, usize> {
    let mut counts = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }
    counts
}

fn main() {
    let text = "hello world hello rust world";
    let counts = word_count(text);
    for (word, count) in &counts {
        println!("{}: {}", word, count);
    }
}
```

---

## 📈 Mermaid Diagrams

### Flowchart
```mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> E[Fix the bug]
    E --> B
    C --> F[Deploy 🚀]
```

### Biometric Authentication Flow (Sequence Diagram)
```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Mobile as Mobile App
    participant API as API Server
    participant DB as Database

    User->>Mobile: Quét Biometric (Vân tay / Khuôn mặt)
    activate Mobile
    Mobile->>Mobile: Check key in storage (Nếu tồn tại)
    Mobile->>Mobile: Mã hóa random string bằng Key từ Secure Storage
    Mobile->>API: Challenge Login
    Note over Mobile,API: Challenge params:<br/>- Encryption Data<br/>- UserId
    deactivate Mobile

    activate API
    API->>DB: Get Key (by user, device)
    DB-->>API: Trả về Key hiện tại
    API->>API: Verify device, key (Giải mã & đối soát Encryption Data)

    alt Xác thực hợp lệ
        API->>API: Generate New Key Pair (Khởi tạo Key mới)
        API->>DB: Save Data (Cập nhật New Key)
        API->>DB: Get Data User By UserId (old func)
        DB-->>API: Trả về thông tin Profile / Session
        API-->>Mobile: Return Info (User Info + New Key)
    else Xác thực thất bại
        API-->>Mobile: Return Fail to mobile
    end
    deactivate API

    activate Mobile
    alt Đăng nhập thành công
        Mobile->>Mobile: Save Info to Secure Storage (Lưu Key mới + User Info)
        Mobile-->>User: Đăng nhập thành công, vào màn hình chính
    else Đăng nhập thất bại
        Mobile-->>User: Yêu cầu đăng nhập lại bằng mật khẩu / PIN
    end
    deactivate Mobile
```

### Basic Sequence Diagram
```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant Server
    participant Database

    User->>Browser: Click "Load Data"
    Browser->>Server: GET /api/data
    Server->>Database: SELECT * FROM items
    Database-->>Server: Results
    Server-->>Browser: JSON Response
    Browser-->>User: Display Data
```

### Pie Chart
```mermaid
pie title Language Distribution
    "TypeScript" : 45
    "CSS" : 25
    "HTML" : 15
    "JavaScript" : 10
    "Other" : 5
```

---

## 🔢 Math (KaTeX)

### Inline Math

The quadratic formula is $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$ and Euler's identity is $e^{i\pi} + 1 = 0$.

### Block Math

$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}
$$

$$
\nabla \times \mathbf{E} = -\frac{\partial \mathbf{B}}{\partial t}
$$

---

## 🔔 Alerts

> [!NOTE]
> This is a note — useful for additional context or background information.

> [!TIP]
> This is a tip — a helpful suggestion for better practices.

> [!IMPORTANT]
> This is important — critical information that should not be missed.

> [!WARNING]
> This is a warning — potential issues that could cause problems.

> [!CAUTION]
> This is a caution — dangerous actions that could lead to data loss.

---

## 💬 Blockquotes

> "The best way to predict the future is to invent it."
> — Alan Kay

> Nested blockquotes:
> > This is a nested quote
> > > And even deeper

---

## 📎 Footnotes

Here's a sentence with a footnote[^1], and another one[^2].

[^1]: This is the first footnote content.
[^2]: And this is the second footnote with a longer explanation that spans a bit more text.

---

## 🖼️ Images

![Placeholder](https://picsum.photos/id/237/200/300)

---

## 🛠️ Interactive Tools Demo

This section showcases the new interactive tools added to **Markdown Preview Pro Max**.

### 1. JSON Tree Explorer
Hover over the block below and switch to **Tree Explorer** tab. Try searching for `"status"` or expanding/collapsing nodes.

```json
{
  "project": "Markdown Preview Pro Max",
  "version": "1.0.0",
  "status": {
    "stable": false,
    "uat": true,
    "progress": 85
  },
  "contributors": [
    {
      "name": "toilathor",
      "role": "Lead Developer"
    },
    {
      "name": "Antigravity",
      "role": "AI Assistant"
    }
  ],
  "features": [
    "KaTeX Math Block Copy",
    "JSON Tree Viewer & Search",
    "Mermaid Zoom/Pan & Download SVG",
    "Code Line Numbers & Word Wrap"
  ]
}
```

### 2. Code Block Controls
Use the buttons in the header of the code block below to toggle line numbers or enable word wrapping.

```javascript
// This is a long line of code designed to demonstrate the word wrap function. If word wrapping is not enabled, this line will overflow the preview block, creating a horizontal scrollbar. Enabling wrap breaks it into readable lines.
console.log("Welcome to Markdown Preview Pro Max! Enjoy the new Line Numbers and Word Wrap toggles!");
```

### 3. Math LaTeX Copying
Hover over the block formula below and click **Copy LaTeX** to copy the raw equation.

$$
f(x) = \sigma(W^T x + b) = \frac{1}{1 + e^{-(W^T x + b)}}
$$

### 4. Interactive Diagrams (Mermaid)
Hover over the diagram below to show the toolbar. You can copy the Mermaid code, download the diagram as an SVG, or open a fullscreen pan & zoom viewer.

```mermaid
graph LR
    subgraph Input
        A[Markdown Text] --> B[Markdown Engine]
    end
    subgraph Rendering
        B --> C{Detect Content}
        C -->|JSON| D[JSON Tree Explorer]
        C -->|Math| E[Copy LaTeX Gutter]
        C -->|Mermaid| F[Zoom & Pan Modal]
        C -->|Code| G[Line Numbers & Wrap]
    end
```

---

## HTML Support

<details>
<summary>Click to expand</summary>

This is hidden content inside a `<details>` tag.

- Item 1
- Item 2
- Item 3

</details>

---

*Powered by Markdown Preview Pro Max* ✨
