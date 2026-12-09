import type { LessonBody } from "./types";

export const part5: Record<string, LessonBody> = {
  cpp_adapter_design_pattern: {
    lede: `An adapter lets a client call a type that was written with a different interface. The adapter translates each call and leaves both original types unchanged.`,
    paragraphs: [
      `An adapter sits between two types that were not written to call each other. The existing type keeps its method names and its data. The client keeps the interface it already programs against. The adapter class implements that client interface and forwards each call, translating names, argument order, and units. You add the adapter at the boundary instead of rewriting either side. When one side is replaced, the adapter is the only type you delete or rewrite.`,
      `Use an adapter when a library, a device driver, or an old module exposes a useful operation under the wrong shape. The client should depend on the interface it owns, not on the foreign type. The adapter may hold a reference or a pointer to the adaptee. It should not copy a heavy object just to rename a method. Keep the translation obvious: one client method maps to one or two adaptee methods, and the units or names change in that function only.`,
    ],
    points: [
      `Implement the interface the client already calls.`,
      `Hold the adaptee by reference or pointer, not by a slicing copy.`,
      `Translate names, units, and argument order in one place.`,
      `Leave both original types unchanged.`,
    ],
    modern: `Store the adaptee as a const reference or std::unique_ptr, and mark the forwarding function override when the client interface is a base class.`,
    code: `#include <iostream>
#include <string>

class LegacyLogger {
public:
    void write_line(const std::string& text) const {
        std::cout << "legacy: " << text << std::endl;
    }
};

class Reporter {
public:
    virtual ~Reporter() = default;
    virtual void report(const std::string& level,
                        const std::string& message) const = 0;
};

class LoggerAdapter : public Reporter {
    const LegacyLogger& logger_;

public:
    explicit LoggerAdapter(const LegacyLogger& logger) : logger_(logger) {}

    void report(const std::string& level,
                const std::string& message) const override {
        logger_.write_line(level + " | " + message);
    }
};

void emit(const Reporter& reporter) {
    reporter.report("info", "adapter wired");
    reporter.report("warn", "shape unchanged");
}

int main() {
    LegacyLogger logger;
    LoggerAdapter adapter(logger);
    emit(adapter);
    std::cout << "client used Reporter only" << std::endl;
    return 0;
}
`,
    check: {
      q: `emit accepts a Reporter const reference. Which statement follows?`,
      choices: [
        `LegacyLogger must derive from Reporter.`,
        `The adapter is copied into emit by value.`,
        `emit can run without naming LegacyLogger.`,
        `write_line must become a virtual function.`,
      ],
      answer: 2,
      why: `emit is written against Reporter, so only the adapter has to know about LegacyLogger.`,
    },
  },

  cpp_bridge_design_pattern: {
    lede: `A bridge splits a type into an abstraction and an implementation that can vary on their own. The abstraction holds the implementation and forwards work to it.`,
    paragraphs: [
      `The bridge pattern answers a different problem than the adapter. An adapter papers over two existing interfaces. A bridge is a structure you choose when you design the types, so a high-level idea and a low-level mechanism do not become one class hierarchy. A message, a shape, or a device handle is the abstraction. A channel, a renderer, or a driver is the implementation. Each side can grow without a combinatorial explosion of subclasses.`,
      `In code the abstraction stores a reference or pointer to an implementation base. Virtual calls, or a template parameter if the choice is fixed at compile time, cross that boundary. Changing the implementation does not require a new abstraction subclass, and adding an abstraction does not require a copy of every implementation. The cost is an extra indirection and a pair of types to name clearly. Use it when both dimensions really vary. Do not introduce it for a single class with one implementation.`,
    ],
    points: [
      `Split the high-level type from the low-level mechanism.`,
      `The abstraction holds an implementation instead of inheriting one per mechanism.`,
      `Adding a mechanism does not multiply the abstraction subclasses.`,
      `Use a bridge only when both dimensions change independently.`,
    ],
    modern: `A compile-time bridge is a template parameter for the implementation; a runtime bridge is a reference or std::unique_ptr to an abstract implementation with override on each concrete channel.`,
    code: `#include <iostream>
#include <string>
#include <utility>

class Channel {
public:
    virtual ~Channel() = default;
    virtual void send(const std::string& body) const = 0;
};

class ConsoleChannel : public Channel {
public:
    void send(const std::string& body) const override {
        std::cout << "console " << body << std::endl;
    }
};

class FileChannel : public Channel {
public:
    void send(const std::string& body) const override {
        std::cout << "file " << body << std::endl;
    }
};

class Message {
protected:
    const Channel& channel_;

public:
    explicit Message(const Channel& channel) : channel_(channel) {}
    virtual ~Message() = default;
    virtual void deliver() const = 0;
};

class Alert : public Message {
    std::string text_;

public:
    Alert(const Channel& channel, std::string text)
        : Message(channel), text_(std::move(text)) {}

    void deliver() const override {
        channel_.send("ALERT " + text_);
    }
};

int main() {
    ConsoleChannel console;
    FileChannel file;
    Alert on_console(console, "disk full");
    Alert on_file(file, "disk full");
    on_console.deliver();
    on_file.deliver();
    std::cout << "same alert, two channels" << std::endl;
    return 0;
}
`,
    check: {
      q: `You need a third way to send an Alert. What do you add?`,
      choices: [
        `A new Channel implementation, and reuse Alert.`,
        `A new Alert subclass for that channel only.`,
        `A data member on Alert for every channel type.`,
        `A switch inside Alert::deliver on a channel name.`,
      ],
      answer: 0,
      why: `Alert already talks to Channel, so a new derived channel plugs in without another Alert type.`,
    },
  },

  cpp_composite_design_pattern: {
    lede: `A composite treats a single item and a group of items through the same interface. Callers walk one tree and do not care which node has children.`,
    paragraphs: [
      `A leaf stores a value and answers for itself. A group stores child nodes and answers by asking each child. Because both types implement the same operations, a function written against the base can accept a file or a folder, a product or a kit, a graphic or a picture made of graphics. The caller does not branch on which concrete type it holds. That is the point of the pattern: the structure can nest, and the operation stays uniform.`,
      `Ownership belongs in the group. A vector of unique_ptr to the base node expresses a tree that deletes children when the parent dies. A raw pointer is a bug unless some other owner is documented and outlives the tree. Operations such as cost, size, or draw recurse. Keep the recursion in the group, not in the client. A leaf returns its own figure and does not pretend to have children. Cycles are not part of this shape; a node should not contain itself.`,
    ],
    points: [
      `One interface covers both a leaf and a group.`,
      `A group owns its children, usually with std::unique_ptr.`,
      `Recursive operations live on the node, not in the caller.`,
      `Do not let a node contain itself.`,
    ],
    modern: `Store children in std::vector<std::unique_ptr<Node>> and give Node a virtual destructor so the root unique_ptr destroys the whole tree.`,
    code: `#include <iostream>
#include <memory>
#include <string>
#include <utility>
#include <vector>

class Node {
public:
    virtual ~Node() = default;
    virtual int cost() const = 0;
    virtual void show(int depth) const = 0;
};

class Leaf : public Node {
    std::string name_;
    int cost_;

public:
    Leaf(std::string name, int cost) : name_(std::move(name)), cost_(cost) {}

    int cost() const override { return cost_; }

    void show(int depth) const override {
        for (int i = 0; i < depth; ++i) {
            std::cout << "  ";
        }
        std::cout << name_ << " " << cost_ << std::endl;
    }
};

class Group : public Node {
    std::string name_;
    std::vector<std::unique_ptr<Node>> kids_;

public:
    explicit Group(std::string name) : name_(std::move(name)) {}

    void add(std::unique_ptr<Node> node) { kids_.push_back(std::move(node)); }

    int cost() const override {
        int total = 0;
        for (const auto& kid : kids_) {
            total += kid->cost();
        }
        return total;
    }

    void show(int depth) const override {
        for (int i = 0; i < depth; ++i) {
            std::cout << "  ";
        }
        std::cout << name_ << std::endl;
        for (const auto& kid : kids_) {
            kid->show(depth + 1);
        }
    }
};

int main() {
    auto root = std::make_unique<Group>("kit");
    root->add(std::make_unique<Leaf>("hammer", 12));
    auto box = std::make_unique<Group>("box");
    box->add(std::make_unique<Leaf>("nail", 1));
    box->add(std::make_unique<Leaf>("screw", 2));
    root->add(std::move(box));
    root->show(0);
    std::cout << "total " << root->cost() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does root->cost() return for the tree in main?`,
      choices: [
        `2, the number of groups`,
        `15, the sum of the three leaf costs`,
        `12, the first leaf only`,
        `3, the number of leaves`,
      ],
      answer: 1,
      why: `Group::cost adds every child, and the leaves contribute 12, 1, and 2.`,
    },
  },

  cpp_decorator_design_pattern: {
    lede: `A decorator wraps an object and adds behavior while keeping the same interface. The wrap is a new object, not a subclass for every combination of features.`,
    paragraphs: [
      `Subclassing every combination of features does not scale. Bold, quoted, and timestamped text would become a grid of derived classes. A decorator implements the same interface as the object it wraps and calls through to it, then adds or changes a piece of the result. You stack wrappers in the order you want the extra behavior to run. The inner object stays usable on its own. The wrapper does not own a second copy of the feature logic.`,
      `A practical decorator holds a reference or a unique_ptr to the inner object and forwards the virtual call. If the decorator must outlive a temporary, it should own the inner object. If the caller owns the inner object, a reference is enough and the lifetime must be obvious. Order matters: wrapping a quoted string in brackets is not the same as wrapping a bracketed string in quotes. Test the stack by printing the final render, not by inspecting the class names.`,
    ],
    points: [
      `Match the interface of the object you wrap.`,
      `Forward the call, then add the extra behavior.`,
      `Stack wrappers instead of creating a subclass per combination.`,
      `Decide whether the decorator owns the inner object.`,
    ],
    modern: `Prefer composition with a reference or std::unique_ptr over a deep inheritance grid; a template wrapper can replace the virtual base when the stack is fixed at compile time.`,
    code: `#include <iostream>
#include <string>
#include <utility>

class Text {
public:
    virtual ~Text() = default;
    virtual std::string render() const = 0;
};

class Plain : public Text {
    std::string body_;

public:
    explicit Plain(std::string body) : body_(std::move(body)) {}
    std::string render() const override { return body_; }
};

class Wrapper : public Text {
protected:
    const Text& inner_;

public:
    explicit Wrapper(const Text& inner) : inner_(inner) {}
};

class Bracket : public Wrapper {
public:
    using Wrapper::Wrapper;
    std::string render() const override {
        return "[" + inner_.render() + "]";
    }
};

class Quote : public Wrapper {
public:
    using Wrapper::Wrapper;
    std::string render() const override {
        return "'" + inner_.render() + "'";
    }
};

int main() {
    Plain plain("go");
    Bracket bracket(plain);
    Quote quote(bracket);
    std::cout << plain.render() << std::endl;
    std::cout << bracket.render() << std::endl;
    std::cout << quote.render() << std::endl;
    return 0;
}
`,
    check: {
      q: `Quote wraps Bracket, which wraps Plain("go"). What does quote.render() return?`,
      choices: [
        `go`,
        `[go]`,
        `['go']`,
        `'[go]'`,
      ],
      answer: 3,
      why: `Bracket renders [go] and Quote puts single quotes around that whole result.`,
    },
  },

  cpp_command_design_pattern: {
    lede: `A command turns a request into an object with an execute operation. The caller can store the object, run it later, and often undo it.`,
    paragraphs: [
      `When a button, a queue, or a log needs to remember work, a direct function call is not enough. The work has to be a value you can hold. A command object stores the receiver and the arguments. execute applies the change. undo applies the inverse, using data saved when the command was built or when it ran. The invoker, which might be a menu or a history stack, depends on the command interface and not on the document type.`,
      `Keep the command small. An append command stores the chunk it added so undo can drop exactly that many characters. It should not assume it is the last command unless the history says so. If you support a stack, undo the top command first. Commands that cannot be reversed should say so in the type, or undo should be a no-op that you test. Do not hide a global document inside the command. Pass the receiver in the constructor so the target is explicit.`,
    ],
    points: [
      `Represent the request as an object, not only as a direct call.`,
      `Store the receiver and the data needed to execute.`,
      `Pair execute with undo when the change is reversible.`,
      `Let the invoker depend on the command interface alone.`,
    ],
    modern: `Use a named command type when undo must see the arguments; std::function is enough only when you store the callable next to the state it needs.`,
    code: `#include <iostream>
#include <string>
#include <utility>

class Document {
    std::string text_;

public:
    void append(const std::string& chunk) { text_ += chunk; }

    void erase_last(std::size_t count) {
        if (count > text_.size()) {
            count = text_.size();
        }
        text_.resize(text_.size() - count);
    }

    const std::string& text() const { return text_; }
};

class Command {
public:
    virtual ~Command() = default;
    virtual void execute() = 0;
    virtual void undo() = 0;
};

class AppendCommand : public Command {
    Document& doc_;
    std::string chunk_;

public:
    AppendCommand(Document& doc, std::string chunk)
        : doc_(doc), chunk_(std::move(chunk)) {}

    void execute() override { doc_.append(chunk_); }

    void undo() override { doc_.erase_last(chunk_.size()); }
};

int main() {
    Document doc;
    AppendCommand first(doc, "ab");
    AppendCommand second(doc, "cd");
    first.execute();
    second.execute();
    std::cout << doc.text() << std::endl;
    second.undo();
    std::cout << doc.text() << std::endl;
    first.undo();
    std::cout << "empty " << std::boolalpha << doc.text().empty() << std::endl;
    return 0;
}
`,
    check: {
      q: `After both append commands run and only the second is undone, what is the document text?`,
      choices: [
        `ab`,
        `abcd`,
        `cd`,
        `an empty string`,
      ],
      answer: 0,
      why: `The second command added cd and its undo erases exactly that chunk, leaving ab.`,
    },
  },

  cpp_proxy_design_pattern: {
    lede: `A proxy stands in for another object and controls access to it. The caller uses the proxy as if it were the real object.`,
    paragraphs: [
      `A proxy has the same interface as the object it represents. The difference is the extra policy around the call. A virtual proxy delays construction or loading until the first real use. A protection proxy checks a right before it forwards. A remote proxy hides the fact that the object lives in another process, though this lesson stays in one process. The caller should not contain the policy. If every call site remembers to load the file first, the proxy is missing.`,
      `Keep the stand-in honest. The first call that needs the real object should create it, and later calls should reuse it. Printing the load step makes that visible. Do not reload on every call unless the policy is specifically to refresh. If construction can fail, the proxy is the place that reports the failure, not a scattered set of callers. The proxy is not an adapter: it does not translate one interface into another. It implements the same interface and adds a gate.`,
    ],
    points: [
      `Match the real object's interface.`,
      `Put the access policy in the proxy, not at every call site.`,
      `Delay expensive work until the first call that needs it.`,
      `Reuse the real object after it has been created.`,
    ],
    modern: `Hold the lazily built object in std::unique_ptr and create it on first use; do not own it with a raw pointer.`,
    code: `#include <iostream>
#include <string>
#include <utility>

class Image {
public:
    virtual ~Image() = default;
    virtual void draw() = 0;
};

class RealImage : public Image {
    std::string path_;

public:
    explicit RealImage(std::string path) : path_(std::move(path)) {
        std::cout << "load " << path_ << std::endl;
    }

    void draw() override {
        std::cout << "draw " << path_ << std::endl;
    }
};

class ImageProxy : public Image {
    std::string path_;
    bool loaded_ = false;

public:
    explicit ImageProxy(std::string path) : path_(std::move(path)) {}

    void draw() override {
        if (!loaded_) {
            std::cout << "load " << path_ << std::endl;
            loaded_ = true;
        }
        std::cout << "draw " << path_ << std::endl;
    }
};

int main() {
    ImageProxy proxy("map.png");
    std::cout << "proxy created" << std::endl;
    proxy.draw();
    proxy.draw();
    return 0;
}
`,
    check: {
      q: `draw is called twice on one ImageProxy. How many load lines are printed?`,
      choices: [
        `none, because the proxy never loads`,
        `two, once per draw`,
        `one, on the first draw only`,
        `one, when the proxy is constructed`,
      ],
      answer: 2,
      why: `The proxy prints load only while loaded_ is false, then sets the flag before later draws.`,
    },
  },

  cpp_questions_answers: {
    lede: `This lesson answers three questions by running them: does pass-by-value copy, does a reference change the caller, and when does a destructor run.`,
    paragraphs: [
      `A short program is a better answer than a paragraph when the question is about behavior. Passing an int by value copies it, so incrementing the parameter leaves the caller unchanged. Passing an int by reference binds the parameter to the caller's object, so the increment sticks. A const reference can observe that same object and cannot assign through the alias. Those three facts settle a large share of interview questions about parameters. You can show each one with a line of output.`,
      `The third question is lifetime. A local object is destroyed at the end of its block, not at the next line and not at the end of the program, unless its storage really lasts that long. A type that prints in its constructor and destructor makes the order visible. Open happens on construction. Close happens when the block ends, before later statements in the outer function. That is RAII in the smallest form: the resource, here just a name, is tied to the scope.`,
    ],
    points: [
      `By-value parameters do not change the caller's object.`,
      `A non-const reference can change the caller's object.`,
      `A const reference can read it and cannot assign through it.`,
      `A local object's destructor runs at the end of its block.`,
    ],
    modern: `Prefer const T& or a cheap T by value, use std::string_view when the function only reads characters, and tie resources to members so a destructor is not a manual close call.`,
    code: `#include <iostream>
#include <string>
#include <utility>

class Trace {
    std::string name_;

public:
    explicit Trace(std::string name) : name_(std::move(name)) {
        std::cout << "open " << name_ << std::endl;
    }

    ~Trace() { std::cout << "close " << name_ << std::endl; }
};

void by_value(int n) { n += 1; }

void by_ref(int& n) { n += 1; }

int main() {
    int x = 10;
    by_value(x);
    std::cout << "after value " << x << std::endl;
    by_ref(x);
    std::cout << "after ref " << x << std::endl;
    const int& alias = x;
    std::cout << "alias " << alias << std::endl;
    {
        Trace gate("session");
        std::cout << "inside" << std::endl;
    }
    std::cout << "after block" << std::endl;
    return 0;
}
`,
    check: {
      q: `x starts at 10. by_value adds 1 to its parameter, then by_ref adds 1. What is x?`,
      choices: [
        `10`,
        `11`,
        `12`,
        `9`,
      ],
      answer: 1,
      why: `The by-value parameter is a copy, so only the later reference parameter changes x.`,
    },
  },

  cpp_quick_guide: {
    lede: `This guide is one program that uses a function, a reference parameter, a branch, a loop, and a vector. Read it as the map of the language you need for small tools.`,
    paragraphs: [
      `Start with a function that does one job and returns a value. Pass an output argument by reference only when the function must change the caller's object. Use if for a decision and a range-based for to walk a container. Prefer std::vector when the count is not a compile-time constant. Print the result with std::cout and std::endl so each step is a line. That set of tools covers a large fraction of everyday C++. The rest of the language hangs off these pieces.`,
      `The program below clamps a reading into a range, stores several readings, and counts how many sit on the top bound. The clamp is a normal function. The count walks the vector. Nothing here is a framework. If you can explain each line without looking it up, you can read most of the later lessons. If a line is unfamiliar, stop and name the feature: parameter, reference, branch, loop, or container. Then run the program and match the numbers to that feature.`,
    ],
    points: [
      `Write small functions that return their result.`,
      `Use a reference when the function must modify the caller.`,
      `Store a runtime sequence in std::vector.`,
      `Walk it with a range-based for, and branch with if.`,
    ],
    modern: `Use constexpr for a bound known at compile time, and change a vector parameter to std::span<const int> when the function should also accept an array.`,
    code: `#include <iostream>
#include <vector>

int clamp(int value, int low, int high) {
    if (value < low) {
        return low;
    }
    if (value > high) {
        return high;
    }
    return value;
}

void record(std::vector<int>& readings, int value) {
    readings.push_back(value);
}

int count_at(const std::vector<int>& readings, int target) {
    int found = 0;
    for (int reading : readings) {
        if (reading == target) {
            ++found;
        }
    }
    return found;
}

int main() {
    constexpr int low = 0;
    constexpr int high = 10;
    std::vector<int> readings;
    record(readings, clamp(12, low, high));
    record(readings, clamp(-3, low, high));
    record(readings, clamp(4, low, high));
    record(readings, clamp(10, low, high));
    std::cout << "size " << readings.size() << std::endl;
    std::cout << "first " << readings.front() << std::endl;
    std::cout << "at-high " << count_at(readings, high) << std::endl;
    return 0;
}
`,
    check: {
      q: `What is clamp(12, 0, 10)?`,
      choices: [
        `10`,
        `12`,
        `0`,
        `11`,
      ],
      answer: 0,
      why: `12 is above the high bound, so clamp returns that bound.`,
    },
  },

  cpp_language_cheatsheet: {
    lede: `A cheatsheet is useful only if the snippets compile. This program runs a short set of syntax patterns and prints each result next to its name.`,
    paragraphs: [
      `Memorizing a page of syntax does not tell you which form you just typed. Running the form does. The program binds a reference and shows that the original object changed. It uses constexpr for a value the compiler must compute. It lets auto stand for an int that is obvious from the initializer. It pushes into a vector and prints the size. Each line of output is a reminder produced by the construct, not a comment that might have drifted from the code.`,
      `Keep your own sheet this small. One example per rule is enough. When you add a line, compile it. A sheet full of code that you have not run will teach you the wrong signature. Prefer the standard spelling: std::vector, std::string, and qualified names, not a global using-directive dumped at the top of every file. When two spellings exist, keep the one you can explain. The check asks you to predict one printed result from the rules, not from a table.`,
    ],
    points: [
      `A reference aliases an object; assigning through it changes that object.`,
      `constexpr marks a value the compiler computes.`,
      `auto deduces from the initializer and does not invent a conversion.`,
      `vector::size grows when you push_back.`,
    ],
    modern: `Add std::string_view for read-only text, std::span for a borrowed sequence, and nullptr instead of 0 or NULL.`,
    code: `#include <iostream>
#include <string>
#include <vector>

int main() {
    int n = 4;
    int& slot = n;
    slot = 9;
    std::cout << "ref " << n << std::endl;

    constexpr int folded = 2 + 3;
    std::cout << "constexpr " << folded << std::endl;

    auto deduced = 6;
    std::cout << "auto " << deduced << std::endl;

    std::vector<int> values{1, 2};
    values.push_back(3);
    std::cout << "size " << values.size() << std::endl;

    std::string label = "sheet";
    label += "!";
    std::cout << "string " << label << std::endl;

    const int& view = n;
    std::cout << "const-ref " << view << std::endl;
    return 0;
}
`,
    check: {
      q: `int n = 4; int& slot = n; slot = 9; What is n?`,
      choices: [
        `4`,
        `13`,
        `0`,
        `9`,
      ],
      answer: 3,
      why: `slot is another name for n, so the assignment writes 9 into n.`,
    },
  },

  cpp_stl_tutorial: {
    lede: `The standard template library is containers, iterators, and algorithms. This tour stores numbers, sorts them, indexes a map, and searches with a standard algorithm.`,
    paragraphs: [
      `A container owns elements. An iterator names a position. An algorithm is a function template that works through iterators or, in modern code, through a range. You do not rewrite a sort for each element type. std::sort arranges a vector. std::map keeps keys ordered and unique. std::find_if walks until a predicate returns true and yields the end iterator when nothing matches. Learning those three pieces is more useful than memorizing every container on the first pass.`,
      `Pick the container from the access pattern. A vector is the default when you append and then scan or sort. A map is the default when you look up by a key and need order. An unordered_map is the default when you need average constant lookup and do not need order. Algorithms should see iterators, not the container's private storage. Pass begin and end, or pass the container to a ranges algorithm. If a loop only searches, use find or find_if instead.`,
    ],
    points: [
      `Containers own elements; algorithms do not.`,
      `std::sort orders a random-access range such as a vector.`,
      `std::map stores unique keys in sorted order.`,
      `std::find_if returns end when the predicate never matches.`,
    ],
    modern: `Prefer std::ranges::sort and std::ranges::find_if when you can pass the container directly; they reject mismatched iterator pairs that the two-iterator overloads accept.`,
    code: `#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<int> nums{4, 1, 3, 2};
    std::sort(nums.begin(), nums.end());
    for (int n : nums) {
        std::cout << n << std::endl;
    }

    std::map<std::string, int> scores;
    scores.insert({"bea", 8});
    scores.insert({"ada", 10});
    scores.insert({"ada", 99});
    std::cout << "first-key " << scores.begin()->first << std::endl;
    std::cout << "ada " << scores["ada"] << std::endl;

    auto it = std::find_if(nums.begin(), nums.end(), [](int n) {
        return n > 2;
    });
    if (it == nums.end()) {
        std::cout << "missing" << std::endl;
    } else {
        std::cout << "found " << *it << std::endl;
    }
    return 0;
}
`,
    check: {
      q: `A std::map is filled with keys bea and ada. Which key is visited first?`,
      choices: [
        `whichever key was inserted first`,
        `ada, because map orders keys with operator<`,
        `bea, because map is a hash table`,
        `the key with the larger mapped int`,
      ],
      answer: 1,
      why: `std::map keeps keys sorted, and the string ada is less than bea.`,
    },
  },

  cpp_standard_library: {
    lede: `The standard library is a set of headers grouped by job. This program uses one facility from utilities, one from numerics, and one from algorithms so the groups are concrete.`,
    paragraphs: [
      `Headers are the map. iostream is formatted input and output. string is owning text. vector, map, and unordered_map are containers. algorithm is the classic iterator algorithms. numeric is folds such as accumulate. memory is smart pointers. utility is pair, move, and swap. optional, variant, and tuple are value carriers. You do not include a header because its name sounds related. You include the header that declares the name you use, and you keep the include list equal to the names in the file.`,
      `The program builds a pair, sums a vector with std::accumulate, and counts matches with std::count. Those calls are the map in action: utility, numeric, algorithm. When you cannot remember where a name lives, look at the name and then the header, not the other way around. A translation unit that includes everything will compile and still teach you nothing about the layout. Add an include when the compiler says a name is missing, then leave it there only if the file still uses that name.`,
    ],
    points: [
      `Include the header that declares the name you use.`,
      `algorithm and numeric supply functions; they do not own elements.`,
      `utility supplies pair and std::move.`,
      `Containers live in their own headers, not inside algorithm.`,
    ],
    modern: `Pair the ranges header with the containers, and prefer std::span over a raw pointer plus a length when a function only needs to view contiguous elements.`,
    code: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::pair<std::string, int> labeled{"sum", 0};
    std::vector<int> nums{1, 2, 3, 2};
    labeled.second = std::accumulate(nums.begin(), nums.end(), 0);
    const auto matches = std::count(nums.begin(), nums.end(), 2);

    std::cout << "utility " << labeled.first << std::endl;
    std::cout << "numeric " << labeled.second << std::endl;
    std::cout << "algorithm " << matches << std::endl;

    int moved = 4;
    int sink = std::move(moved);
    std::cout << "moved " << sink << std::endl;
    const auto odds = std::count_if(nums.begin(), nums.end(), [](int n) {
        return n % 2 != 0;
    });
    std::cout << "odds " << odds << std::endl;
    return 0;
}
`,
    check: {
      q: `Which header declares std::accumulate?`,
      choices: [
        `<algorithm>`,
        `<vector>`,
        `<numeric>`,
        `<utility>`,
      ],
      answer: 2,
      why: `std::accumulate is a numeric fold, so its declaration lives in the numeric header.`,
    },
  },

  cpp_useful_resources: {
    lede: `A practice plan is a short loop: write a function, compile it, predict the output, then change one requirement. This program is the first drill in that loop.`,
    paragraphs: [
      `Do not start practice by reading another overview. Start with a function whose result you can compute by hand. The drill here is a bounded average. Readings below a floor or above a ceiling are rejected. Accepted readings update a count and a total. The average is integer division of the total by the count, and an empty accepted set returns zero instead of dividing by zero. Predict the average before you run it. A mismatch is either a bug or a bad hand calculation.`,
      `Repeat the same shape on the next drill. Change one rule, such as using rounding instead of truncation, and predict again. Keep the program under a hundred lines so you can see all of it. After it is correct, write the same function with a different signature, for example taking a span of const int instead of a vector. That second pass teaches the boundary of the function without changing the arithmetic. Stop when you can explain every branch. Starting a second topic earlier only hides the first gap.`,
    ],
    points: [
      `Practice a function you can compute by hand.`,
      `Reject out-of-range inputs explicitly.`,
      `Guard the empty case before you divide.`,
      `Change one requirement at a time and predict again.`,
    ],
    modern: `When the arithmetic is solid, widen the parameter from std::vector<int> to std::span<const int> so arrays and vectors share the same function.`,
    code: `#include <iostream>
#include <vector>

int bounded_average(const std::vector<int>& readings, int floor, int ceiling) {
    int total = 0;
    int count = 0;
    for (int reading : readings) {
        if (reading < floor || reading > ceiling) {
            continue;
        }
        total += reading;
        ++count;
    }
    if (count == 0) {
        return 0;
    }
    return total / count;
}

int main() {
    const std::vector<int> sample{1, 5, 11, -2, 10};
    const int floor = 0;
    const int ceiling = 10;
    const int average = bounded_average(sample, floor, ceiling);
    std::cout << "kept " << 3 << std::endl;
    std::cout << "average " << average << std::endl;

    const std::vector<int> none{20, 30};
    std::cout << "empty " << bounded_average(none, floor, ceiling) << std::endl;
    return 0;
}
`,
    check: {
      q: `Readings 1, 5, and 10 are kept; 11 and -2 are rejected. What integer average is printed?`,
      choices: [
        `5`,
        `16`,
        `3`,
        `0`,
      ],
      answer: 0,
      why: `The kept total is 16 and the kept count is 3, so integer division yields 5.`,
    },
  },

  cpp_discussion: {
    lede: `A study partner is a second function that checks the first. One side computes, and the other compares that result with a value you agreed on beforehand.`,
    paragraphs: [
      `Working alone makes it easy to stare at a wrong result until it looks right. Split the work the way a pair of partners would. The producer function takes the inputs and returns the answer. The checker takes that answer and the expected value and reports match or miss. You write the expected value before you write the producer, or you compute it on paper first. The checker does not reimplement the producer. If it did, both copies could share one bug and agree.`,
      `The program uses that split on a small word score. Letters add their alphabet position, case insensitive, and any other character adds nothing. The checker prints match only when the producer hits the expected total. Use the same method on a harder function: leave the expected numbers in the checker, and keep the policy in the producer. When the checker fails, do not edit the expected value until you can explain why the old one was wrong.`,
    ],
    points: [
      `Write the expected result before you trust the code.`,
      `Keep the policy in the producer and the comparison in the checker.`,
      `Do not implement the same algorithm twice.`,
      `Change the expected value only when you can explain the old one.`,
    ],
    modern: `A checker can stay a plain function now and become a test assertion later; either way it compares a result and does not recompute the policy.`,
    code: `#include <iostream>
#include <string>
#include <string_view>

int word_score(std::string_view word) {
    int total = 0;
    for (char ch : word) {
        char lower = ch;
        if (lower >= 'A' && lower <= 'Z') {
            lower = static_cast<char>(lower - 'A' + 'a');
        }
        if (lower >= 'a' && lower <= 'z') {
            total += (lower - 'a') + 1;
        }
    }
    return total;
}

bool agrees(int got, int expected) { return got == expected; }

int main() {
    const int expected_ab = 3;
    const int got_ab = word_score("Ab");
    std::cout << "score " << got_ab << std::endl;
    if (agrees(got_ab, expected_ab)) {
        std::cout << "match" << std::endl;
    } else {
        std::cout << "miss" << std::endl;
    }

    const int got_bang = word_score("a!");
    std::cout << "bang " << got_bang << std::endl;
    if (agrees(got_bang, 1)) {
        std::cout << "bang-match" << std::endl;
    } else {
        std::cout << "bang-miss" << std::endl;
    }
    return 0;
}
`,
    check: {
      q: `Using this scorer, what is word_score("a!")?`,
      choices: [
        `0, because punctuation cancels the letter`,
        `2, because the string has two characters`,
        `27, because '!' is scored after 'z'`,
        `1, because only the letter a contributes`,
      ],
      answer: 3,
      why: `a is position 1 and the exclamation mark is ignored, so the total is 1.`,
    },
  },

  cpp_interview_questions: {
    lede: `Two drills show up constantly: reverse a sequence without confusing iterators, and write a class that correctly follows the Rule of Zero.`,
    paragraphs: [
      `Reversing a vector is a test of whether you modify a copy or the caller's object, and whether you use a standard algorithm. std::reverse swaps elements from the ends toward the middle. It does not allocate. If the function takes the vector by value, the caller keeps the original and the returned object is reversed. If it takes a reference, it reverses in place. Say which one you wrote. Prefer std::reverse unless you were asked to write the swaps.`,
      `The Rule of Zero says that if your class only holds members that already manage their resources, you declare no destructor, no copy operations, and no move operations. std::string and std::vector are such members. The compiler generates the special members, and they do the right thing: copy copies the characters and elements, destroy frees them, move steals the buffers. Do not add an empty destructor. It suppresses some generated moves and signals that ownership is unclear.`,
    ],
    points: [
      `std::reverse reorders elements in place and does not allocate.`,
      `Passing the vector by value reverses a copy and returns it.`,
      `Rule of Zero means no custom destructor, copy, or move.`,
      `std::string and std::vector already manage their own buffers.`,
    ],
    modern: `Follow the Rule of Zero first; if you truly own a raw resource, follow the Rule of Five or wrap that resource so the class can return to zero.`,
    code: `#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

std::vector<int> reversed(std::vector<int> values) {
    std::reverse(values.begin(), values.end());
    return values;
}

class Roster {
    std::string team_;
    std::vector<int> scores_;

public:
    Roster(std::string team, std::vector<int> scores)
        : team_(std::move(team)), scores_(std::move(scores)) {}

    const std::string& team() const { return team_; }

    int total() const {
        int sum = 0;
        for (int score : scores_) {
            sum += score;
        }
        return sum;
    }
};

int main() {
    const std::vector<int> original{4, 5, 6};
    const std::vector<int> flipped = reversed(original);
    std::cout << "front " << original.front() << std::endl;
    for (int n : flipped) {
        std::cout << n << std::endl;
    }

    Roster west{"west", {1, 2, 3}};
    Roster copy = west;
    std::cout << copy.team() << std::endl;
    std::cout << west.total() << std::endl;
    std::cout << copy.total() << std::endl;
    return 0;
}
`,
    check: {
      q: `Roster holds a string and a vector and declares no destructor. Which rule is that?`,
      choices: [
        `Rule of Five, because every class must define all five special members`,
        `Rule of Zero, because the members already manage their resources`,
        `Rule of Three, because a copy constructor is still required`,
        `No rule applies unless the class is polymorphic`,
      ],
      answer: 1,
      why: `string and vector already clean up their buffers, so the compiler-generated special members are correct.`,
    },
  },

  cpp_online_quiz: {
    lede: `The checkpoint prints one number. You should be able to compute it from a reference, a vector copy, and a function call before you run the program.`,
    paragraphs: [
      `Read the program from the inside out. A reference bound to an int is another name for that int, so an update through the reference changes the value the later lines will read. A vector constructed from that value copies the number at that moment; later changes to the int do not rewrite the stored element. A range-based for adds the elements that are actually in the vector. The function then adds its bonus to that total and prints one integer. Every step is sequenced and visible.`,
      `When you miss a checkpoint like this, do not rerun it until the number looks familiar. Write the value of each variable after each statement. Include the vector's size and its elements. Then compare your sheet to the source. The usual misses are treating a reference as a copy, forgetting that initializer values are copied into the vector, and using integer addition when you assumed something else. The printed line is the whole answer.`,
    ],
    points: [
      `A reference update changes the object it names.`,
      `A vector initializer copies values; it does not store references.`,
      `A later assignment to the int does not edit elements already copied.`,
      `The printed number is the function result, not an intermediate.`,
    ],
    modern: `If the bonus and the total are easy to swap, pass a small struct instead of two ints so the call site names each role.`,
    code: `#include <iostream>
#include <vector>

int score(int total, int bonus) {
    return total + bonus;
}

int accumulate(const std::vector<int>& parts) {
    int total = 0;
    for (int part : parts) {
        total += part;
    }
    return total;
}

int main() {
    int base = 10;
    int& slot = base;
    slot += 5;
    std::vector<int> parts{slot, 2, 3};
    base = 0;
    const int total = accumulate(parts);
    std::cout << score(total, 1) << std::endl;
    return 0;
}
`,
    check: {
      q: `What single number does this checkpoint print?`,
      choices: [
        `21`,
        `6`,
        `1`,
        `15`,
      ],
      answer: 0,
      why: `slot raises base to 15 before the vector copies it, base = 0 does not rewrite the vector, and score adds 1 to 20.`,
    },
  },

  cpp_online_test: {
    lede: `A timed drill is a small function with a stated complexity and a result you can check by hand. This one returns the earliest index of a target and the maximum value.`,
    paragraphs: [
      `Give yourself a few minutes and write the function before you read the body if you want the pressure. The contract is simple. The function scans from the front and returns the index of the first equal element. If the target is absent it returns -1, not the size, so a miss cannot be confused with a position. A second function returns the maximum value, or zero when the vector is empty. Both are linear scans. Neither allocates.`,
      `Under a timer, the failures are predictable. People return an iterator and call it an index. People use size_t and then cannot return -1 cleanly. People update the maximum before they look at the first element and start from zero, which is wrong for a vector of negative numbers. This drill uses zero only for the empty case, and otherwise starts from the first element. After the drill, say the complexity out loud: one pass, proportional to the length.`,
    ],
    points: [
      `Return the first matching index, scanning from the front.`,
      `Return -1 when the target is missing.`,
      `Compute max from the first element, not from zero.`,
      `Both functions are a single pass over the vector.`,
    ],
    modern: `In production code, return std::optional<std::size_t> or the iterator from std::ranges::find; the int sentinel is only a drill constraint.`,
    code: `#include <iostream>
#include <vector>

int first_index(const std::vector<int>& values, int target) {
    for (int i = 0; i < static_cast<int>(values.size()); ++i) {
        if (values[static_cast<std::size_t>(i)] == target) {
            return i;
        }
    }
    return -1;
}

int max_value(const std::vector<int>& values) {
    if (values.empty()) {
        return 0;
    }
    int best = values.front();
    for (int value : values) {
        if (value > best) {
            best = value;
        }
    }
    return best;
}

int main() {
    const std::vector<int> nums{3, 7, 7, 1};
    const std::vector<int> negatives{-4, -1, -3};
    const std::vector<int> empty;
    std::cout << first_index(nums, 7) << std::endl;
    std::cout << first_index(nums, 9) << std::endl;
    std::cout << max_value(negatives) << std::endl;
    std::cout << max_value(empty) << std::endl;
    return 0;
}
`,
    check: {
      q: `What is max_value on the vector {-4, -1, -3}?`,
      choices: [
        `0, because the function starts from zero`,
        `-4, the first element, because later values are ignored`,
        `-1, the greatest element`,
        `-3, the last element`,
      ],
      answer: 2,
      why: `The scan starts at the first element and then keeps the greater of -4, -1, and -3.`,
    },
  },

  cplusplus_mock_test: {
    lede: `This mock question asks what a virtual call does when the object is held by value and when it is held by reference. The program prints both results.`,
    paragraphs: [
      `The static type is the type of the variable. The dynamic type is the type of the object actually constructed. A virtual call uses the dynamic type only when the object was not sliced. Initializing a base object from a derived object copies the base subobject and drops the rest, so the dynamic type becomes the base. A base reference or pointer bound to a live derived object keeps that derived type, and the override runs.`,
      `Say the words while you trace it. Value initialization slices. A reference does not. A unique_ptr to Base that owns a Derived also does not slice, and the virtual destructor on the base is what makes delete through that pointer defined. If the base destructor is not virtual, deleting a derived object through a base pointer is undefined. The mock answer is incomplete if you mention override and forget the destructor. The program uses unique_ptr so ownership ends in the smart pointer, which still requires the virtual destructor.`,
    ],
    points: [
      `Copying a derived object into a base value slices off the derived part.`,
      `A base reference bound to a derived object does not slice.`,
      `Virtual calls then use the derived override.`,
      `A base used to own derived objects through a pointer needs a virtual destructor.`,
    ],
    modern: `Hold the polymorphic object in std::unique_ptr<Base>, give Base a virtual destructor, mark overrides with override, and do not store polymorphic objects by value.`,
    code: `#include <iostream>
#include <memory>
#include <string>

class Base {
public:
    virtual ~Base() = default;
    virtual std::string id() const { return "base"; }
};

class Derived : public Base {
public:
    std::string id() const override { return "derived"; }
};

void print_id(const Base& item) {
    std::cout << item.id() << std::endl;
}

int main() {
    Derived derived;
    Base sliced = derived;
    std::cout << sliced.id() << std::endl;
    print_id(derived);
    std::unique_ptr<Base> owned = std::make_unique<Derived>();
    std::cout << owned->id() << std::endl;
    return 0;
}
`,
    check: {
      q: `Base sliced = derived; then sliced.id() is called. What does it print?`,
      choices: [
        `derived, because id is virtual`,
        `base, because the derived part was sliced off`,
        `the program is ill-formed`,
        `undefined behavior, because the destructor is virtual`,
      ],
      answer: 1,
      why: `Initializing a Base value from a Derived copies only the Base subobject, so the virtual call sees Base.`,
    },
  },

  cpp_pdf_version: {
    lede: `Field notes are the mistakes that survive a quick reading: integer division, a signed comparison, and a loop bound taken from size. This program prints the careful versions.`,
    paragraphs: [
      `Integer division drops the remainder. Five divided by two is two when both operands are int. If you want a floating result, convert one operand before the division. A signed int compared with an unsigned value can be converted to unsigned, and a negative number becomes a large positive value. Compare signed with signed after you know the unsigned value fits, or structure the code so the two sides already share a signed type. The program prints the quotient and the safe comparison.`,
      `A loop from zero up to size is the ordinary safe shape, because the index and the bound are both unsigned and the condition is a less-than test. Do not write a size_t countdown that checks the index against zero. That condition is always true. If you need a reverse walk, use a reverse iterator, or an index that you test before you decrement. These notes are the three places the program refuses to be clever: division, comparison, and the loop bound. Read each printed line as the corrected result.`,
    ],
    points: [
      `Integer division truncates toward zero.`,
      `Do not compare a negative signed value directly with an unsigned value.`,
      `Loop upward with an unsigned index using a less-than test against size.`,
      `Walk backward with reverse iterators, not with a size_t checked against zero.`,
    ],
    modern: `Use std::ssize when you intentionally want a signed size, and std::cmp_less from utility when you must order mixed integer types without the usual promotions.`,
    code: `#include <iostream>
#include <iterator>
#include <utility>
#include <vector>

int main() {
    const int quotient = 5 / 2;
    const double real = 5 / 2.0;
    std::cout << "quotient " << quotient << std::endl;
    std::cout << "real " << real << std::endl;

    const int neg = -1;
    const unsigned pos = 1;
    const auto promoted = static_cast<unsigned>(neg);
    std::cout << "raw " << (promoted < pos) << std::endl;
    std::cout << "safe " << std::cmp_less(neg, pos) << std::endl;

    std::vector<int> values{3, 5, 7};
    int total = 0;
    for (std::size_t i = 0; i < values.size(); ++i) {
        total += values[i];
    }
    std::cout << "total " << total << std::endl;
    std::cout << "ssize " << std::ssize(values) << std::endl;

    for (auto it = values.rbegin(); it != values.rend(); ++it) {
        std::cout << "rev " << *it << std::endl;
    }
    return 0;
}
`,
    check: {
      q: `What is the value of the int expression 5 / 2?`,
      choices: [
        `2.5`,
        `3`,
        `2.0`,
        `2`,
      ],
      answer: 3,
      why: `Both operands are int, so the division truncates the remainder and yields 2.`,
    },
  },

  up_format: {
    lede: `std::format builds a string from a format string and arguments. The placeholders and the values stay next to each other, which is easier to read than a long insertion chain.`,
    paragraphs: [
      `An insertion chain hides the final layout in a sequence of operators. A format string shows the layout in one place. Each replacement field is a pair of braces. An empty field takes the next argument. A field may name an index, a width, and a format specifier. A specifier such as :.1f asks for one digit after the decimal point. A specifier such as :>6 asks for a width of six, aligned to the right. The function returns a std::string. It does not write to the stream by itself.`,
      `The format string is checked against the argument types. A mismatch is ill-formed when the format string is a constant, which is the ordinary case when you pass a literal. That is the reason to prefer format over a hand-built string of conversions you hope match. Width and precision are presentation, not a change to the stored value. The program formats an id, a name, and a score, then formats an integer in a field of width six.`,
    ],
    points: [
      `std::format returns a std::string.`,
      `An empty replacement field takes the next argument in order.`,
      `:.1f changes presentation; it does not assign back into the variable.`,
      `A literal format string is type-checked against the arguments.`,
    ],
    modern: `Include the format header and compile as C++20; C++23 std::print writes a formatted line directly, and until then you stream the string that std::format returns.`,
    code: `#include <format>
#include <iostream>
#include <string>

int main() {
    const int id = 17;
    const std::string name = "ada";
    const double score = 8.5;
    const std::string line =
        std::format("id={} name={} score={:.1f}", id, name, score);
    std::cout << line << std::endl;

    const std::string indexed = std::format("{1} then {0}", "left", "right");
    std::cout << indexed << std::endl;

    const std::string wide = std::format("{:>6}", 42);
    std::cout << wide << std::endl;

    const std::string padded = std::format("{:0>4}", 7);
    std::cout << padded << std::endl;

    const std::string braces = std::format("use {{braces}}");
    std::cout << braces << std::endl;
    std::cout << std::format("whole {}", static_cast<int>(score)) << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::format return?`,
      choices: [
        `a std::string you can store or print`,
        `void, after writing straight to std::cout`,
        `a string_view into the format literal`,
        `an ostream& so calls can be chained on cout`,
      ],
      answer: 0,
      why: `std::format builds and returns a std::string; it does not insert into a stream by itself.`,
    },
  },

  up_string_view: {
    lede: `std::string_view is a non-owning view of characters. It can refer to a string literal, a std::string, or any contiguous character sequence without copying those characters.`,
    paragraphs: [
      `A function that only reads text does not need to own it. Taking std::string by value forces a copy. Taking a const string reference still names an owning type the function does not need, and a literal argument builds a temporary string. string_view stores a pointer and a length. Copying the view copies those two words, not the characters. The view is valid only while the characters remain alive. A view into a temporary string, or into a string you then mutate or destroy, dangles.`,
      `The program passes both a std::string and a string literal to one function. The function counts a character by walking the view. A second step takes a substr of the view, which is another view into the same buffer, not a new allocation. substr on a string_view does not allocate; it can still throw if the position is out of range. Prefer string_view in parameters that only read. Return std::string when the caller must own the result after the source is gone.`,
    ],
    points: [
      `string_view does not own the characters.`,
      `It can bind to a literal, a std::string, or a pointer plus length.`,
      `Copying a view does not copy the text.`,
      `The underlying characters must outlive the view.`,
    ],
    modern: `Take std::string_view by value, because it is already a pointer and a length; do not return a view to a local string.`,
    code: `#include <iostream>
#include <string>
#include <string_view>

std::size_t count_char(std::string_view text, char needle) {
    std::size_t found = 0;
    for (char ch : text) {
        if (ch == needle) {
            ++found;
        }
    }
    return found;
}

int main() {
    const std::string owned = "street";
    const char* literal = "street";
    std::cout << count_char(owned, 't') << std::endl;
    std::cout << count_char(literal, 'e') << std::endl;

    const std::string_view slice = std::string_view(owned).substr(0, 3);
    std::cout << slice << std::endl;
    std::cout << slice.size() << std::endl;

    const std::string_view whole = owned;
    std::cout << (whole.data() == owned.data()) << std::endl;
    return 0;
}
`,
    check: {
      q: `A function takes std::string_view by value and reads the characters. What is copied at the call?`,
      choices: [
        `the entire character buffer`,
        `a new std::string temporary in every case`,
        `only the view's pointer and length`,
        `nothing, because a view cannot bind to a std::string`,
      ],
      answer: 2,
      why: `string_view is a pointer plus a length, so passing it by value does not copy the characters.`,
    },
  },

  up_span: {
    lede: `std::span is a non-owning view of a contiguous sequence. One function can accept an array or a std::vector without copying elements and without decaying the array to a bare pointer.`,
    paragraphs: [
      `Array decay is the loss of the length at the boundary of a function. A parameter declared as a pointer no longer knows how many elements were passed. A span stores a pointer and a count, so the length arrives with the data. A span can be built from a C array, a vector, or a std::array. The function that sums elements takes a span of const int and does not care which container the caller used. The const element type means the function will not write through the view.`,
      `A span may cover the whole sequence or a subrange. Constructing a span from a pointer and a count is allowed, and it is also how you create a bug if the count is wrong. Prefer the constructors that deduce the extent from an array or a vector when you have them. A static extent encodes the length in the type. A dynamic extent stores the length at run time. The program sums a whole array, a whole vector, and a two-element subrange.`,
    ],
    points: [
      `span carries a pointer and a length.`,
      `It does not own or allocate the elements.`,
      `A span of const int can view an array or a vector.`,
      `A subspan is a smaller view of the same storage.`,
    ],
    modern: `Prefer std::span<const T> for read-only parameters that need contiguous elements, and use ranges when the algorithm should also accept non-contiguous views.`,
    code: `#include <iostream>
#include <span>
#include <vector>

int sum(std::span<const int> values) {
    int total = 0;
    for (int value : values) {
        total += value;
    }
    return total;
}

int main() {
    const int raw[] = {1, 2, 3, 4};
    const std::vector<int> boxed{5, 6, 7};
    std::cout << sum(raw) << std::endl;
    std::cout << sum(boxed) << std::endl;

    const std::span<const int> mid(raw + 1, 2);
    std::cout << sum(mid) << std::endl;
    std::cout << mid.size() << std::endl;

    const std::span<const int> whole = boxed;
    std::cout << whole.front() << std::endl;
    return 0;
}
`,
    check: {
      q: `sum is called with the array {1, 2, 3, 4} and then with a span of the middle two elements. What is the second sum?`,
      choices: [
        `10`,
        `5`,
        `9`,
        `2`,
      ],
      answer: 1,
      why: `The subspan starts at 2 and covers two elements, so the sum is 2 + 3.`,
    },
  },

  up_optional: {
    lede: `std::optional holds a value or nothing, and std::variant holds exactly one of several types. Together they replace a sentinel integer and a loosely typed flag.`,
    paragraphs: [
      `Returning zero hides failure when zero is also a legal result, and a negative code works only if every caller remembers it. optional of int either contains an int or it does not. Test it in a condition, then dereference, or call value_or for a fallback. variant is a different tool: it always holds exactly one alternative, and the alternatives need not be related by inheritance. A variant of int and string can store a code or a message, not both, and not neither.`,
      `Do not probe a variant with a chain of index checks scattered through the program. std::visit applies a callable to the active alternative. A generic lambda can handle every alternative that supports the operations you use. The program visits a variant that first holds a string and then an int, and it parses a digit string into optional of int. An empty view or a non-digit yields nullopt. Forget that check and you will read a sentinel and think the parse succeeded.`,
    ],
    points: [
      `optional is a value or no value, not a magic number.`,
      `Dereference an optional only after you know it contains a value.`,
      `variant holds exactly one of its alternative types.`,
      `std::visit handles the alternative that is active.`,
    ],
    modern: `Return std::optional instead of a sentinel; for a value-or-error result, C++23 std::expected is the direct tool, and until then a variant of value and error plus std::visit is the explicit substitute.`,
    code: `#include <iostream>
#include <optional>
#include <string>
#include <string_view>
#include <variant>

std::optional<int> parse_positive(std::string_view text) {
    if (text.empty()) {
        return std::nullopt;
    }
    int value = 0;
    for (char ch : text) {
        if (ch < '0' || ch > '9') {
            return std::nullopt;
        }
        value = value * 10 + (ch - '0');
    }
    if (value == 0) {
        return std::nullopt;
    }
    return value;
}

int main() {
    std::variant<int, std::string> item = std::string("box");
    std::visit([](const auto& value) { std::cout << value << std::endl; }, item);
    item = 4;
    std::visit([](const auto& value) { std::cout << value << std::endl; }, item);

    if (auto parsed = parse_positive("12")) {
        std::cout << *parsed << std::endl;
    }
    if (!parse_positive("12a")) {
        std::cout << "bad" << std::endl;
    }
    if (!parse_positive("0")) {
        std::cout << "zero-rejected" << std::endl;
    }
    return 0;
}
`,
    check: {
      q: `What does std::visit do with a variant?`,
      choices: [
        `It returns the index and leaves the value untouched in the caller.`,
        `It default-constructs every alternative and prints them all.`,
        `It converts every alternative to string_view.`,
        `It invokes a callable with the alternative that is currently held.`,
      ],
      answer: 3,
      why: `visit applies the callable to the active alternative, not to the ones that are not stored.`,
    },
  },

  up_bindings: {
    lede: `A structured binding gives a name to each element of a pair, a tuple, an array, or an aggregate. You stop writing first, second, and get at every call site.`,
    paragraphs: [
      `Many functions return two related values. A pair, a tuple, or a small aggregate with public data members is awkward to unpack by hand. A structured binding declares names for the pieces in one line. auto with brackets and a copy initialization copies the object, and the new names refer to the members of that copy. auto with a reference binds names to the original members, so an assignment through a name writes the member. The number of names must match the number of elements.`,
      `The program unpacks a plain aggregate, a tuple, and each pair in a map. Map iteration yields a pair whose key is const, so the binding name for the key is const as well. You cannot rename a key by assigning to that binding. Structured bindings do not reach private members unless the type provides the tuple protocol. For your own simple aggregates, public data members are enough. For private state, return a tuple from a member function or expose the tuple interface on purpose.`,
    ],
    points: [
      `The number of names must match the number of elements.`,
      `auto [a, b] = value copies; auto& [a, b] = value aliases.`,
      `A map loop binds a const key and the mapped value.`,
      `Public aggregates work without a custom tuple protocol.`,
    ],
    modern: `Return a small aggregate or std::tuple and unpack it at the call site; do not pass a pile of out-parameters when the values are produced together.`,
    code: `#include <iostream>
#include <map>
#include <string>
#include <tuple>
#include <utility>

struct Point {
    int x;
    int y;
};

std::tuple<std::string, int> row_for(std::string name, int age) {
    return {std::move(name), age};
}

int main() {
    Point point{3, 4};
    auto [x, y] = point;
    std::cout << x << std::endl;
    std::cout << y << std::endl;
    x = 9;
    std::cout << point.x << std::endl;

    auto [name, age] = row_for("ada", 36);
    std::cout << name << std::endl;
    std::cout << age << std::endl;

    std::map<std::string, int> scores{{"bea", 8}, {"ada", 10}};
    for (const auto& [key, value] : scores) {
        std::cout << key << " " << value << std::endl;
    }
    return 0;
}
`,
    check: {
      q: `Point point{3, 4}; auto [x, y] = point; x = 9; What is point.x?`,
      choices: [
        `3, because the binding copied the aggregate`,
        `9, because structured bindings are references by default`,
        `4, because the names are reversed`,
        `0, because the copy leaves the source moved-from`,
      ],
      answer: 0,
      why: `auto [x, y] = point copies the aggregate, so assigning to x does not write point.x.`,
    },
  },

  up_ranges: {
    lede: `A range is something you can iterate. A view is a lazy range that transforms or filters another range without building a new container until you read the elements.`,
    paragraphs: [
      `Classic algorithms take a pair of iterators. Ranges let you pass the container, and views let you describe a pipeline. The pipe connects a range to a view adaptor. filter keeps elements that satisfy a predicate. transform applies a function to each remaining element. Neither adaptor walks the vector when you write the pipeline. The walk happens when a loop or an algorithm reads the view. That laziness is why a pipeline is cheap to build and why it must not outlive the container it refers to.`,
      `Views are not containers. They do not own the elements of the source, and writing a filtered view does not snapshot the matches unless you copy the results into a vector. If you need a stable list, construct a vector from the view. Ranges algorithms such as count_if take the container directly and do not force you to pass begin and end. Use them when the whole container is the input, and use a view when you need a composed slice of the work.`,
    ],
    points: [
      `A view pipeline is lazy until something iterates it.`,
      `filter and transform do not allocate a result vector by themselves.`,
      `The source container must outlive the view.`,
      `ranges::count_if accepts the container instead of an iterator pair.`,
    ],
    modern: `Include the ranges header and compose std::views::filter and std::views::transform; copy into a vector only when you need the results to outlive the pipeline.`,
    code: `#include <algorithm>
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> nums{1, 2, 3, 4, 5, 6};
    auto evens_doubled =
        nums | std::views::filter([](int n) { return n % 2 == 0; }) |
        std::views::transform([](int n) { return n * 2; });

    for (int n : evens_doubled) {
        std::cout << n << std::endl;
    }

    const auto above = std::ranges::count_if(nums, [](int n) { return n > 3; });
    std::cout << above << std::endl;

    std::vector<int> kept;
    for (int n : evens_doubled) {
        kept.push_back(n);
    }
    std::cout << kept.size() << std::endl;
    std::cout << kept.front() << std::endl;
    return 0;
}
`,
    check: {
      q: `When does the filter predicate run for a views pipeline stored in a local variable?`,
      choices: [
        `While the pipeline expression is being built`,
        `At compile time, for every element`,
        `When a loop or algorithm reads the view`,
        `Once, before main, because views are globals`,
      ],
      answer: 2,
      why: `filter and transform are lazy adaptors, so the predicate runs as the view is iterated.`,
    },
  },

  up_concepts: {
    lede: `A concept names a set of requirements on a type. A requires clause uses that name so a template fails at the call with a constraint, instead of failing deep inside the body.`,
    paragraphs: [
      `An unconstrained template accepts any type and then fails inside the body, often with an error that points at a library implementation. A constraint fails at the call, and the message names the requirement the argument did not meet. std::integral is a standard concept. A custom concept can require an expression, such as adding two values, and can require that the result converts to a chosen type. The program constrains one function with std::integral and another with a small Addable concept.`,
      `Keep concepts small and about syntax the template actually uses. A concept that demands half of a container's interface, when the function only adds two values, helps no one. A requires clause on the template is the direct form. You can also write the concept name in place of typename, which means the same thing for a single constraint. Constraints are not runtime checks. They do not test values, only types. If the rule is about a number being positive, that is still an if statement.`,
    ],
    points: [
      `A constraint is checked at the call, not after a deep instantiation.`,
      `std::integral is a standard concept for integer types.`,
      `A requires expression can demand that an operation is valid.`,
      `Concepts constrain types; value checks still belong in ordinary code.`,
    ],
    modern: `Put a small concept or a requires clause on the template, include the concepts header, and prefer a standard concept such as std::integral when it already says what you mean.`,
    code: `#include <concepts>
#include <iostream>
#include <string>

template <typename T>
requires std::integral<T>
T double_it(T value) {
    return value + value;
}

template <typename T>
concept Addable = requires(T a, T b) {
    { a + b } -> std::convertible_to<T>;
};

template <Addable T>
T add(T a, T b) {
    return a + b;
}

int main() {
    std::cout << double_it(21) << std::endl;
    std::cout << add(3, 4) << std::endl;
    const std::string left = "ab";
    const std::string right = "cd";
    std::cout << add(left, right) << std::endl;
    std::cout << double_it(5) << std::endl;
    return 0;
}
`,
    check: {
      q: `Why is double_it(std::string("ab")) ill-formed?`,
      choices: [
        `std::string has no size member`,
        `The requires clause demands std::integral`,
        `Addable rejects every class type`,
        `double_it is not a template`,
      ],
      answer: 1,
      why: `double_it is constrained with std::integral, and std::string is not an integer type.`,
    },
  },

  up_filesystem: {
    lede: `std::filesystem treats paths, directories, and file status as values. This program writes a small file, queries it, reads it back, and removes it.`,
    paragraphs: [
      `A path is not a string, though you can construct one from a string. The path type knows about separators and about operations such as filename and parent path. exists and file_size ask the operating system about a path. They do not open the file for you to read the bytes. You still use a file stream, or another facility, for the contents. The program creates a file, writes two lines, reports exists and file_size, then reads the lines back and removes the file.`,
      `Filesystem errors are part of the interface. Functions that take an error_code argument report failure without throwing. The overloads that do not take an error_code throw filesystem_error. A short program that expects a writable directory can use the throwing forms and still be honest about that choice. Removing a file that is still open is platform-sensitive, so this program closes the streams before it calls remove. Do not hard-code a machine-specific absolute path. A relative path keeps the example local. Check exists afterward instead of assuming the delete worked.`,
    ],
    points: [
      `std::filesystem::path is a path, not just a string.`,
      `exists and file_size query status; they do not read the bytes.`,
      `Close streams before you remove the file they used.`,
      `The throwing overloads report failure with filesystem_error.`,
    ],
    modern: `Use std::filesystem for paths and status, and keep the byte transfer in a file stream; pass std::error_code when the caller must handle a missing path without an exception.`,
    code: `#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>

int main() {
    namespace fs = std::filesystem;
    const fs::path path = "fs_note.txt";
    {
        std::ofstream out(path);
        out << "alpha" << std::endl;
        out << "beta" << std::endl;
    }

    std::cout << "exists " << fs::exists(path) << std::endl;
    std::cout << "size " << fs::file_size(path) << std::endl;
    std::cout << "name " << path.filename().string() << std::endl;

    std::ifstream in(path);
    std::string line;
    int lines = 0;
    while (std::getline(in, line)) {
        std::cout << line << std::endl;
        ++lines;
    }
    in.close();

    fs::remove(path);
    std::cout << "lines " << lines << std::endl;
    std::cout << "gone " << !fs::exists(path) << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::filesystem::file_size report?`,
      choices: [
        `the file size in bytes`,
        `the number of text lines`,
        `the length of the path string`,
        `always zero for a text file`,
      ],
      answer: 0,
      why: `file_size returns the size of the file in bytes, not a line count or a path length.`,
    },
  },

  up_random: {
    lede: `The random header separates an engine from a distribution. The engine produces bits, and the distribution turns those bits into the range you asked for.`,
    paragraphs: [
      `std::rand is a global function with a weak algorithm and a shared seed. std::mt19937 is a deterministic engine: the same seed produces the same sequence, which is what you want in a test and in this lesson. A distribution such as uniform_int_distribution maps engine output onto an inclusive integer range. You call the distribution with the engine. You do not take the engine output and apply your own modulo. Modulo biases the result when the range does not divide the engine's range.`,
      `Create the engine once and reuse it. Constructing an mt19937 is not free, and reconstructing it with the same seed repeats the sequence from the start, which looks like a bug if you expected fresh numbers. Distributions may keep a little state, so reuse those too when you are in a tight loop. A real program often seeds from std::random_device for a non-deterministic start, then keeps the engine. This lesson uses a constant seed so the sequence is explainable.`,
    ],
    points: [
      `mt19937 is the engine; the distribution shapes the values.`,
      `The same seed reproduces the same sequence.`,
      `Do not reduce engine output with modulo.`,
      `Reuse one engine instead of rebuilding it for every number.`,
    ],
    modern: `Seed std::mt19937 from std::random_device in production and from a constant in tests, then draw with a distribution from the random header rather than std::rand.`,
    code: `#include <iostream>
#include <random>

int main() {
    std::mt19937 engine(2026);
    std::uniform_int_distribution<int> die(1, 6);
    int total = 0;
    for (int i = 0; i < 5; ++i) {
        const int roll = die(engine);
        total += roll;
        std::cout << roll << std::endl;
    }
    std::cout << "total " << total << std::endl;

    std::uniform_real_distribution<double> unit(0.0, 1.0);
    const double sample = unit(engine);
    std::cout << "in-range " << (sample >= 0.0 && sample < 1.0) << std::endl;

    std::mt19937 replay(2026);
    std::uniform_int_distribution<int> die_again(1, 6);
    std::cout << "replay " << die_again(replay) << std::endl;
    std::cout << "replay2 " << die_again(replay) << std::endl;
    std::cout << "same-seed" << std::endl;
    return 0;
}
`,
    check: {
      q: `Why should you avoid mapping mt19937 output into a range with the remainder operator?`,
      choices: [
        `The remainder operator is ill-formed on the engine result`,
        `mt19937 only produces floating values`,
        `The engine forbids being called more than once`,
        `A remainder can bias some outcomes when the range does not divide evenly`,
      ],
      answer: 3,
      why: `A distribution maps the engine's full range onto your bounds; a raw remainder does not, and some values become more likely.`,
    },
  },

  up_chrono: {
    lede: `std::chrono measures intervals with typed durations. A count of milliseconds is not an int you might accidentally add to a count of seconds.`,
    paragraphs: [
      `A duration is a count plus a period. seconds and milliseconds are ratios relative to a second, encoded in the type. Adding two seconds to five hundred milliseconds is a type-checked conversion to their common period, not a silent addition of the bare numbers 2 and 500. duration_cast truncates when you convert to a coarser unit. Casting 1500 milliseconds to seconds yields 1, not 2, because the remaining half second does not round up.`,
      `The same header provides calendar types. A year_month_day stores a civil date as a year, a month, and a day, not as a formatted string. You can build one with the calendar literals and the division operator defined for those types. The program prints the year, month, and day as integers so you can see the parts without depending on a stream format. Prefer durations for intervals, time_point for a clock reading, and calendar types for a civil date.`,
    ],
    points: [
      `Durations carry a unit in the type, not only in a variable name.`,
      `duration_cast truncates toward a coarser unit.`,
      `Adding seconds and milliseconds converts to a common period.`,
      `year_month_day stores a civil date as year, month, and day.`,
    ],
    modern: `Use std::chrono durations and time_point for intervals and instants, and year_month_day for a civil date; do not store those ideas as a bare int from time.h.`,
    code: `#include <chrono>
#include <iostream>

int main() {
    using namespace std::chrono;
    const milliseconds ms = 1500ms;
    const seconds sec = duration_cast<seconds>(ms);
    const microseconds us = ms;
    std::cout << ms.count() << std::endl;
    std::cout << sec.count() << std::endl;
    std::cout << us.count() << std::endl;

    const auto sum = 2s + 500ms;
    const auto sum_ms = duration_cast<milliseconds>(sum);
    std::cout << sum_ms.count() << std::endl;

    const year_month_day date = 2026y / October / 31d;
    std::cout << static_cast<int>(date.year()) << std::endl;
    std::cout << static_cast<unsigned>(date.month()) << std::endl;
    std::cout << static_cast<unsigned>(date.day()) << std::endl;
    std::cout << date.ok() << std::endl;
    const hours half_day = 12h;
    std::cout << duration_cast<minutes>(half_day).count() << std::endl;
    return 0;
}
`,
    check: {
      q: `What is duration_cast<seconds>(1500ms).count()?`,
      choices: [
        `1500`,
        `1`,
        `2`,
        `1500000`,
      ],
      answer: 1,
      why: `Casting to seconds truncates, so 1500 milliseconds becomes 1 second.`,
    },
  },

  lib_iostream: {
    lede: `The iostream header declares the standard stream objects and ties them to the narrow-character stream types. This lesson uses the output stream and the tie between the streams, without reading input.`,
    paragraphs: [
      `iostream includes the input and output stream templates and defines cin, cout, cerr, and clog. cout is standard output and is unit buffered in the usual tied setup. cerr is meant for errors and is not fully buffered. clog is the buffered error stream. You pick one channel and stay with it so a reader knows where a line belongs. sync_with_stdio connects the C++ streams with the C stdio layer, and turning it off is wrong if the program also uses printf.`,
      `endl inserts a newline and flushes the stream. A flush forces buffered characters out. That is the right call when a person is watching a prompt, and it is wasteful inside a tight loop that prints thousands of lines. For ordinary line output in a short program, endl makes the line appear immediately, which is what these lessons want. The program also prints a bool with boolalpha so the text is true or false rather than 1 or 0.`,
    ],
    points: [
      `cout, cin, cerr, and clog are declared by iostream.`,
      `sync_with_stdio controls the link to C stdio.`,
      `endl writes a newline and flushes.`,
      `boolalpha prints bool values as words.`,
    ],
    modern: `Keep std::format or an ostream inserter for layout, leave sync_with_stdio on unless you have measured output and you do not mix printf, and do not share cout across threads without a lock.`,
    code: `#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    std::cout << "channel cout" << std::endl;
    std::cout << std::boolalpha;
    std::cout << "tied " << static_cast<bool>(std::cin.tie()) << std::endl;
    std::cout << "flag " << true << std::endl;

    std::cout << std::noboolalpha;
    std::cout << "flag-raw " << true << std::endl;
    std::cout << std::boolalpha;
    std::cout << "flag-word " << false << std::endl;

    std::cout.setf(std::ios::unitbuf);
    std::cout << "unitbuf on" << std::endl;
    std::cout.unsetf(std::ios::unitbuf);
    std::cout << "unitbuf off" << std::endl;
    std::cout << "width " << std::cout.width() << std::endl;
    std::cout << "ready" << std::endl;
    std::cout << "streams" << std::endl;
    return 0;
}
`,
    check: {
      q: `Besides inserting a newline, what does std::endl do?`,
      choices: [
        `It switches the stream to hexadecimal`,
        `It closes the stream`,
        `It flushes the stream`,
        `It sets boolalpha`,
      ],
      answer: 2,
      why: `endl writes the newline and then flushes, so buffered characters are sent out.`,
    },
  },

  lib_istream: {
    lede: `The istream header defines the input side of the stream library. The extraction operator skips leading whitespace and parses the next value, and this program reads two tokens from standard input.`,
    paragraphs: [
      `An input stream converts characters into values. The extraction operator for an int reads an optional sign and digits. For a string it reads the next whitespace-delimited word. Leading whitespace is discarded for these formatted extractions. If the characters cannot form the requested integer, the stream sets failbit and stores zero in that integer. You test the stream, or the extraction expression, before you trust the variables. A failed read is not a successful zero. It is a failed stream that will refuse later extractions until you clear it.`,
      `This program expects one integer and one word on standard input. It adds one to the integer and prints the word unchanged. That is enough to see that extraction, not getline, is the tool when the input is token-shaped. Use getline when spaces belong inside the value. Do not mix the two without knowing that extraction leaves the trailing newline in the buffer, so a following getline can read an empty line.`,
    ],
    points: [
      `operator>> skips leading whitespace and parses one value.`,
      `A string extraction reads one whitespace-delimited word.`,
      `Failure sets failbit and blocks later extractions until clear.`,
      `Test the extraction before you use the variables.`,
    ],
    modern: `Prefer std::getline into a string and then parse with std::from_chars or a string stream when the record can contain spaces; keep operator>> for simple whitespace-separated tokens.`,
    code: `#include <iostream>
#include <string>

bool all_letters(const std::string& word) {
    if (word.empty()) {
        return false;
    }
    for (char ch : word) {
        const bool lower = ch >= 'a' && ch <= 'z';
        const bool upper = ch >= 'A' && ch <= 'Z';
        if (!lower && !upper) {
            return false;
        }
    }
    return true;
}

int main() {
    int number = 0;
    std::string word;
    if (!(std::cin >> number >> word)) {
        std::cout << "miss" << std::endl;
        return 0;
    }
    std::cout << number + 1 << std::endl;
    std::cout << word << std::endl;
    std::cout << word.size() << std::endl;
    std::cout << std::boolalpha << all_letters(word) << std::endl;
    std::cout << "sum " << number + static_cast<int>(word.size()) << std::endl;
    return 0;
}
`,
    stdin: `41 bolt
`,
    check: {
      q: `operator>> is used to read a std::string. What does it extract?`,
      choices: [
        `the next whitespace-delimited word`,
        `the rest of the line, including spaces`,
        `exactly one character`,
        `every remaining character in the file`,
      ],
      answer: 0,
      why: `Formatted string extraction skips leading whitespace and stops at the next whitespace.`,
    },
  },

  lib_ostream: {
    lede: `The ostream header is the output half of the stream library. The insertion operator writes a value, and you can overload it for your own types.`,
    paragraphs: [
      `ostream provides formatted and unformatted output and the insertion overloads for built-in types. Each insertion returns the stream, which is why calls chain. A custom type joins that chain with a non-member function that takes an ostream reference and a const reference to the type, writes the fields, and returns the stream. The function is not a member, so the left operand can be the stream. Keep the format of that function stable. Callers will read it, and sometimes another program will parse it.`,
      `The program prints a point through the overload and then prints one coordinate with a width so you can see that manipulators affect later insertions. Width applies to the next insertion and then resets. Other flags, such as the fill character, stay until you change them. Write the overload from public data or accessors. Reach for a friend only when the representation must stay private. Flush when the line must be visible immediately. These lessons use endl for that newline and flush together.`,
    ],
    points: [
      `operator<< returns the stream so insertions can chain.`,
      `Overload << as a non-member for your type.`,
      `Return the ostream reference from that overload.`,
      `setw affects the next insertion only; many other flags stick.`,
    ],
    modern: `Provide operator<< for logging and std::formatter when you adopt std::format; both should print the same public fields so the two spellings do not drift.`,
    code: `#include <iomanip>
#include <iostream>

struct Point {
    int x;
    int y;
};

std::ostream& operator<<(std::ostream& out, const Point& point) {
    out << point.x << "," << point.y;
    return out;
}

int main() {
    const Point point{8, 13};
    std::cout << point << std::endl;
    std::cout << std::setw(4) << std::setfill('0') << point.x << std::endl;
    std::cout << point.y << std::endl;
    std::cout << std::setfill(' ') << std::setw(4) << point.y << std::endl;
    const Point origin{0, 1};
    std::cout << origin << std::endl;
    std::cout << origin.x + origin.y << std::endl;
    std::cout << "done" << std::endl;
    return 0;
}
`,
    check: {
      q: `A custom operator<< for Point should return what?`,
      choices: [
        `void`,
        `the ostream& it was given, so insertions can continue`,
        `a new std::string`,
        `the Point by value`,
      ],
      answer: 1,
      why: `Returning the stream reference is what makes cout << point << std::endl compile and chain.`,
    },
  },

  lib_iomanip: {
    lede: `The iomanip header declares manipulators that take arguments, such as width, fill, and precision. They change how the next values are formatted on a stream.`,
    paragraphs: [
      `A manipulator is an object you insert into a stream to change formatting. setfill, setw, and setprecision live in iomanip because they need an argument. setw sets the minimum width of the next insertion only. setfill sets the character used to pad that width, and it remains in force. setprecision means different things depending on the float field. With the default format it limits significant digits. With fixed it sets digits after the decimal point, which is what this program selects.`,
      `Integer base is also a stream flag. hex, dec, and oct change how integers are rendered until you change the base again. showbase adds a prefix for non-decimal bases. Those flags do not affect strings. They do affect later numbers, including numbers you did not mean to print in hexadecimal. Save and restore flags with the stream's flags function if a helper should not leak its format into the caller. The program resets the base to decimal after the hexadecimal line so later numbers are not stuck in hex.`,
    ],
    points: [
      `setw, setfill, and setprecision come from iomanip.`,
      `setw applies only to the next insertion.`,
      `fixed plus setprecision sets digits after the decimal point.`,
      `hex stays in effect until you switch the base back.`,
    ],
    modern: `Prefer a std::format specification for one-off layout; use iomanip when you are already writing to a stream and need sticky flags such as fixed or hex.`,
    code: `#include <iomanip>
#include <iostream>

void show_width(int value) {
    std::cout << std::setw(6) << std::setfill('0') << value << std::endl;
    std::cout << value << std::endl;
}

int main() {
    show_width(42);
    std::cout << std::setfill(' ');
    std::cout << std::fixed << std::setprecision(2) << 3.14159 << std::endl;

    std::cout << std::hex << std::showbase << 255 << std::endl;
    std::cout << std::dec << std::noshowbase << 255 << std::endl;

    std::cout << std::boolalpha << false << std::endl;
    std::cout << std::setw(5) << std::setfill('*') << 7 << std::endl;
    std::cout << 8 << std::endl;
    std::cout << std::setfill(' ') << std::defaultfloat << 1.5 << std::endl;
    for (int n = 1; n <= 2; ++n) {
        std::cout << std::setw(3) << n << std::endl;
    }
    return 0;
}
`,
    check: {
      q: `How long does the effect of std::setw last?`,
      choices: [
        `until the stream is destroyed`,
        `for every later insertion of a number`,
        `until std::endl is inserted`,
        `for the next insertion only`,
      ],
      answer: 3,
      why: `Width is reset after the next formatted insertion, unlike fill or base, which stick.`,
    },
  },

  lib_fstream: {
    lede: `The fstream header provides file streams: ofstream writes, ifstream reads, and fstream can do both. This program writes lib_note.txt and reads that same path back.`,
    paragraphs: [
      `A file stream is a stream plus a file buffer. You construct it with a path, or you call open. When the stream object is destroyed it closes the file. The program uses a nested block so the ofstream is closed before the ifstream opens the same path. That ordering avoids reading a write buffer that has not been flushed, because destruction flushes and closes. The file is text. Each line is written with endl. Reading uses getline, which extracts characters up to a newline and discards that newline.`,
      `Check the stream after you open it if the path might be unwritable. The stream converts to false when the open or a later operation failed. This lesson writes into the current directory under the fixed name lib_note.txt and then reads that name. It does not append. The default ofstream mode truncates an existing file, so a second run replaces the notes rather than growing them. Use ios::app when you truly mean to append, and close by leaving scope.`,
    ],
    points: [
      `ofstream writes, ifstream reads, fstream can do both.`,
      `Destroying the stream flushes and closes the file.`,
      `The default ofstream open truncates an existing file.`,
      `Use ios::app only when you mean to append.`,
    ],
    modern: `Pass a std::filesystem::path to the file stream when you already have one, and prefer RAII scope for the close instead of a manual close on every return path.`,
    code: `#include <fstream>
#include <iostream>
#include <string>

int main() {
    const char* path = "lib_note.txt";
    {
        std::ofstream out(path);
        if (!out) {
            std::cout << "open-out failed" << std::endl;
            return 0;
        }
        out << "note-1" << std::endl;
        out << "note-2" << std::endl;
    }

    std::ifstream in(path);
    if (!in) {
        std::cout << "open-in failed" << std::endl;
        return 0;
    }
    std::string line;
    int count = 0;
    while (std::getline(in, line)) {
        std::cout << line << std::endl;
        ++count;
    }
    std::cout << "count " << count << std::endl;
    return 0;
}
`,
    check: {
      q: `An ofstream is opened on an existing file with the default mode. What happens to the old bytes?`,
      choices: [
        `They are kept, and new bytes are appended`,
        `They are kept, and new bytes are written at the start without truncation`,
        `They are discarded because the file is truncated`,
        `The open fails if the file already exists`,
      ],
      answer: 2,
      why: `The default ofstream open mode includes truncation, so an existing file is replaced.`,
    },
  },

  lib_sstream: {
    lede: `The sstream header adapts a stream to a string in memory. ostringstream builds text, istringstream parses text you already have, and stringstream can do both.`,
    paragraphs: [
      `A string stream is the way to reuse the formatting you already know without touching a file or the console. Insert values into an ostringstream, then call str to take the resulting string. Feed that string, or any other string, to an istringstream and extract values back. The formatting rules are the same as cin and cout, including whitespace skipping. This is the right tool for a small parser of tokens you produced yourself, not for a whole file.`,
      `The program writes two integers separated by a space into an ostringstream, then extracts them from an istringstream built on that string and prints their sum. A second stringstream shows str as the way to read the buffer back out. Replacing the buffer with str resets the contents you will parse next. If an integer extraction fails, that integer becomes zero and the stream is no longer good. Clear the state before you parse a different string on the same stream object.`,
    ],
    points: [
      `ostringstream formats values into a string.`,
      `istringstream extracts values from a string you already hold.`,
      `str returns a copy of the underlying string.`,
      `A failed extraction leaves the stream failed until you clear it.`,
    ],
    modern: `Use std::format to build a string when you only need output, and keep a string stream when you need both formatting and later extraction with the same operator rules.`,
    code: `#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::ostringstream built;
    built << 3 << " " << 4;
    const std::string text = built.str();
    std::cout << text << std::endl;

    std::istringstream parsed(text);
    int left = 0;
    int right = 0;
    parsed >> left >> right;
    std::cout << left + right << std::endl;

    std::stringstream both;
    both << "ok";
    std::cout << both.str() << std::endl;
    both.str("next");
    std::cout << both.str() << std::endl;

    int unused = -1;
    std::istringstream bad("nope");
    bad >> unused;
    std::cout << std::boolalpha << bad.fail() << std::endl;
    std::cout << unused << std::endl;
    return 0;
}
`,
    check: {
      q: `What does ostringstream::str return?`,
      choices: [
        `a std::string copy of the buffer`,
        `an ostream& for chaining`,
        `a pointer you must delete`,
        `the number of characters written`,
      ],
      answer: 0,
      why: `str copies the characters accumulated in the string stream out as a std::string.`,
    },
  },

  lib_ios: {
    lede: `The ios header defines ios_base and basic_ios, the state and flags shared by every stream. This lesson reads a small buffer and prints the stream state around a failed extraction.`,
    paragraphs: [
      `Every stream carries a state mask. good means no error flag is set. eof means an input operation reached the end. fail means a formatting or extraction failure. bad means the stream is broken at a lower level. A failed extraction sets failbit, and further extractions do nothing until you call clear. clear with no argument sets the state back to good. The characters that were not extracted stay in the buffer for a later read after clear.`,
      `Flags on ios_base also control formatting: the base field, the float field, boolalpha, and unit buffering. rdstate returns the mask. setstate adds bits. You rarely need the raw bits if good, fail, and eof answer the question. Do not test eof alone as the loop condition for input. The usual loop tests the extraction itself, which reports failure both at end of file and on malformed input. eof can be true after a successful read that consumed the last character, so it is not the same as a failed read.`,
    ],
    points: [
      `failbit means a formatted operation failed.`,
      `Further extractions do nothing until clear.`,
      `clear restores a usable state without discarding leftover characters.`,
      `eof alone is the wrong loop condition for input.`,
    ],
    modern: `Test the extraction in the loop condition, call clear only when you intend to recover, and prefer std::expected or a parser result when a failed token should be data rather than stream state.`,
    code: `#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::istringstream in("12 x");
    int number = 0;
    in >> number;
    std::cout << number << std::endl;
    std::cout << std::boolalpha << in.good() << std::endl;

    int second = -1;
    in >> second;
    std::cout << in.fail() << std::endl;
    std::cout << second << std::endl;

    in.clear();
    std::string word;
    in >> word;
    std::cout << word << std::endl;
    std::cout << in.fail() << std::endl;
    std::cout << "state " << in.rdstate() << std::endl;
    std::cout << "len " << word.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `An extraction fails and sets failbit. What do later extractions do before clear?`,
      choices: [
        `They retry the same characters and may succeed`,
        `They do nothing and leave the stream failed`,
        `They clear failbit automatically`,
        `They close the stream`,
      ],
      answer: 1,
      why: `A stream with failbit set refuses further extractions until you clear the state.`,
    },
  },

  lib_streambuf: {
    lede: `A streambuf is the buffer underneath a stream. rdbuf returns that buffer, and inserting it into another stream copies the unread characters across.`,
    paragraphs: [
      `Streams format values. Stream buffers move characters. When you already have text in a stringstream and you want it on cout, you do not need to extract tokens and insert them again. Inserting the source rdbuf into cout copies from the current get position through the end. The program writes two lines into a stringstream, then inserts its rdbuf into cout. The lines appear on standard output, including the newlines the stringstream stored. After the copy, the get position is at the end, so a second insert copies nothing.`,
      `This is a copy of the buffered characters, not a second formatting pass. Manipulators on cout do not reformat the characters inside the buffer. If you needed to parse the text, you would extract typed values instead. rdbuf is also how you connect a file stream's buffer to cout to dump a file, using the same insertion. Do not delete the pointer you get from rdbuf. It is owned by the stream. The copy ends when the source buffer is exhausted or the destination fails.`,
    ],
    points: [
      `rdbuf returns the stream's buffer; it does not transfer ownership.`,
      `Inserting a streambuf copies unread characters to the destination.`,
      `The copy starts at the current get position.`,
      `A second copy sees an exhausted get area and writes nothing.`,
    ],
    modern: `Use rdbuf to dump a prepared buffer to cout, and use std::format or typed extraction when the destination needs a different layout than the characters you already stored.`,
    code: `#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::stringstream buffer;
    buffer << "one" << std::endl;
    buffer << "two" << std::endl;
    std::cout << buffer.rdbuf();
    std::cout << "copied" << std::endl;
    std::cout << "first copy finished" << std::endl;

    std::stringstream again;
    again << buffer.rdbuf();
    std::cout << "second " << again.str().size() << std::endl;
    std::cout << std::boolalpha << again.fail() << std::endl;

    buffer.clear();
    buffer.str("three");
    buffer.seekg(0);
    std::cout << buffer.rdbuf();
    std::cout << std::endl;
    std::cout << "end" << std::endl;
    return 0;
}
`,
    check: {
      q: `Inserting a stringstream's rdbuf into cout copies characters from where?`,
      choices: [
        `from the start of the buffer, ignoring the get position`,
        `from the put area backward`,
        `from the current get position through the end`,
        `from cout back into the stringstream`,
      ],
      answer: 2,
      why: `The streambuf insertion reads unread input, starting at the get pointer and continuing until the buffer is exhausted.`,
    },
  },

  lib_iosfwd: {
    lede: `The iosfwd header forward-declares the stream types so a header can name them without including the full stream definitions. The function body that actually writes still needs the full header.`,
    paragraphs: [
      `A forward declaration lets you name a type before its members are known. You can take a reference or a pointer to that incomplete type, and you can declare a function that uses the reference. You cannot call a member, and you cannot insert into the stream, until the type is complete. iosfwd exists so a header can mention ostream or istream in a signature without pulling in the whole iostream implementation. The full definition is still required in the source file that actually writes to the stream.`,
      `The program includes iosfwd first and declares a function that takes an ostream reference. The definition of that function comes after iostream is included, and only the definition writes to the stream. A pointer to an incomplete stream would also compile and would prove much less, because you could not show a legal write. The reference parameter is the realistic shape: headers traffic in stream references, and source files include iostream and write. Headers that only mention streams can stop at iosfwd, and the writing file includes iostream.`,
    ],
    points: [
      `iosfwd forward-declares the stream types.`,
      `A header can take ostream& after including only iosfwd.`,
      `The function body that inserts into the stream needs the full definition.`,
      `Do not include the heavy stream headers only to spell a reference parameter.`,
    ],
    modern: `Include iosfwd in headers that only mention streams, include iostream in the source file that writes, and keep std::format out of a header unless that header actually formats.`,
    code: `#include <iosfwd>
#include <string>

std::string label(std::ostream& out, int value);

#include <iostream>

std::string label(std::ostream& out, int value) {
    out << "value=" << value;
    return "ok";
}

void announce(std::ostream& out, const std::string& text) {
    out << text;
}

int main() {
    const std::string status = label(std::cout, 7);
    std::cout << std::endl;
    announce(std::cout, status);
    std::cout << std::endl;
    announce(std::cout, "fwd");
    std::cout << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does a header include iosfwd instead of iostream when it only declares a function taking ostream&?`,
      choices: [
        `To name the stream types without including their full definitions`,
        `Because iostream cannot declare ostream`,
        `Because a reference parameter requires an incomplete type forever`,
        `Because iosfwd defines operator<<`,
      ],
      answer: 0,
      why: `iosfwd supplies forward declarations, which are enough for a reference parameter and not enough to insert into the stream.`,
    },
  },

  lib_string: {
    lede: `The string header defines std::string, an owning sequence of characters. It stores its size, can grow, and offers the operations you would otherwise rewrite on a raw buffer.`,
    paragraphs: [
      `A std::string owns its characters and knows its length. You do not need a separate terminator to ask for the size, though the standard guarantees a null character after the end so c_str can be passed to a C API. append and operator+= add characters and may reallocate. A reallocation invalidates pointers, references, and iterators into the string. substr returns a new owning string, not a view. find returns the index of a match or npos. replace edits a range in place.`,
      `Prefer string members to hand-written loops when a member states the intent. find is the search. substr is the slice. Empty strings are valid and have size zero. Comparison is lexicographic and case sensitive. A string can hold embedded null characters because the length is stored, so do not treat size and strlen as the same thing once you have inserted a zero byte. Pass a string by const reference or, if the function only reads characters, take a string_view.`,
    ],
    points: [
      `std::string owns its characters and stores the size.`,
      `Reallocation invalidates pointers and iterators into the string.`,
      `substr returns a new string; find returns npos on a miss.`,
      `size and a C strlen are not interchangeable if the string holds an embedded null.`,
    ],
    modern: `Take std::string_view for read-only parameters, return std::string by value, and use std::string::npos rather than a magic index when find misses.`,
    code: `#include <iostream>
#include <string>

int main() {
    std::string text = "bridge";
    text.append("-span");
    std::cout << text.size() << std::endl;
    std::cout << text.substr(0, 6) << std::endl;

    const auto at = text.find("span");
    std::cout << (at != std::string::npos) << std::endl;
    std::cout << at << std::endl;

    text.replace(6, 1, "/");
    std::cout << text << std::endl;
    std::cout << std::boolalpha << text.empty() << std::endl;

    const std::string prefix = text.substr(0, 6);
    std::cout << prefix << std::endl;
    std::cout << (prefix == "bridge") << std::endl;
    std::cout << (text.find("zz") == std::string::npos) << std::endl;
    std::cout << text.c_str() << std::endl;
    std::cout << text.back() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::string::substr return?`,
      choices: [
        `a string_view into the original buffer`,
        `an iterator pair`,
        `npos when the slice is in range`,
        `a new std::string that owns the copied characters`,
      ],
      answer: 3,
      why: `substr allocates and returns a new owning string; it is not a non-owning view.`,
    },
  },
};


