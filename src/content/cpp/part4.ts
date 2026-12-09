import type { LessonBody } from "./types";

export const part4: Record<string, LessonBody> = {
  cpp_virtual_function: {
    lede: "A virtual function is selected from the dynamic type when the call goes through a base pointer or reference. A call on a base object, including a sliced copy, uses the base body.",
    paragraphs: [
      "Declaring a member function virtual means a call through a base pointer or base reference selects the final overrider for the dynamic type of the object. The compiler emits an indirect call, typically through a virtual table stored with the object. The same name called on a base value uses the base body, because that object's dynamic type is the base. Copying a derived object into a base variable slices away the derived subobject, so the copy is not polymorphic.",
      "The override must match the base signature: name, parameter types, cv-qualifiers, and ref-qualifiers. A near match that changes a parameter is a new overload, and the base function remains the virtual slot. Constructors cannot be virtual, because the virtual table still belongs to the class whose constructor is running. A polymorphic base needs a virtual destructor so delete through a base pointer runs the derived destructor before the base destructor.",
    ],
    points: [
      "Mark the base function virtual so the call can be dispatched at run time.",
      "Call through a pointer or reference if the derived body must run.",
      "Copying a derived object into a base value slices off the derived part.",
      "Give a polymorphic base a virtual destructor.",
    ],
    modern: "C++20 allows a virtual function to be constexpr. A constant expression may use that virtual call when the dynamic type is known while the expression is evaluated; a runtime call through a base pointer still uses dynamic dispatch.",
    code: `#include <iostream>

class Shape {
 public:
  virtual ~Shape() = default;
  virtual int area() const { return 0; }
  virtual const char* name() const { return "shape"; }
};

class Rect : public Shape {
 public:
  Rect(int w, int h) : w_(w), h_(h) {}
  int area() const override { return w_ * h_; }
  const char* name() const override { return "rect"; }

 private:
  int w_;
  int h_;
};

class Tri : public Shape {
 public:
  Tri(int b, int h) : b_(b), h_(h) {}
  int area() const override { return (b_ * h_) / 2; }
  const char* name() const override { return "tri"; }

 private:
  int b_;
  int h_;
};

static void report(const Shape& shape) {
  std::cout << "name: " << shape.name() << std::endl;
  std::cout << "area: " << shape.area() << std::endl;
}

int main() {
  Rect rect(4, 5);
  Tri tri(6, 4);
  Shape sliced = rect;
  report(rect);
  report(tri);
  std::cout << "sliced name: " << sliced.name() << std::endl;
  std::cout << "sliced area: " << sliced.area() << std::endl;
  Shape* ptr = &tri;
  std::cout << "ptr name: " << ptr->name() << std::endl;
  std::cout << "ptr area: " << ptr->area() << std::endl;
  return 0;
}`,
    check: {
      q: "A Shape* points at a Tri object. Shape::area is virtual and Tri overrides it. Which body runs for ptr->area()?",
      choices: [
        "Tri::area, because the dynamic type is Tri.",
        "Shape::area, because the pointer type is Shape.",
        "Both bodies, with Shape::area running first.",
        "Neither body, unless area is also static.",
      ],
      answer: 0,
      why: "Virtual dispatch uses the dynamic type of the object, not the static type of the pointer.",
    },
  },
  cpp_pure_virtual_functions_vs_abstract_classes: {
    lede: "A pure virtual function is declared with = 0 and leaves the class without a final overrider. Any class that still has a pure virtual function is abstract and cannot be instantiated.",
    paragraphs: [
      "The syntax virtual int area() const = 0 declares a virtual function and states that this class does not supply the final overrider. A class that declares a pure virtual function, or inherits one it does not override, is abstract. You cannot create an object of an abstract type, by value or with new. Pointers and references to that type are allowed, because they can refer to a concrete derived object.",
      "A derived class becomes concrete only after it overrides every pure virtual function it still inherits. Override some of them and the derived class stays abstract, so it can be used as a further base but not as an object. A pure virtual function may have a body defined outside the class, and a derived override may call that body, but the base remains abstract. This is the usual C++ form of a runtime interface: the base names the operations, and only complete types implement them.",
    ],
    points: [
      "= 0 makes a virtual function pure and the class abstract.",
      "An abstract type cannot be used to declare an object.",
      "A derived class stays abstract until every pure function is overridden.",
      "Pointers and references to the abstract base are valid.",
    ],
    modern: "C++20 std::is_abstract_v<T> is true exactly when T is abstract. A concept such as std::derived_from<T, Base> can constrain a template argument without making Base abstract and without replacing a pure virtual interface.",
    code: `#include <iostream>
#include <memory>
#include <string>

class Widget {
 public:
  virtual ~Widget() = default;
  virtual std::string draw() const = 0;
};

class Button : public Widget {
 public:
  explicit Button(std::string label) : label_(std::move(label)) {}
  std::string draw() const override { return "button " + label_; }

 private:
  std::string label_;
};

class Label : public Widget {
 public:
  explicit Label(std::string text) : text_(std::move(text)) {}
  std::string draw() const override { return "label " + text_; }

 private:
  std::string text_;
};

static void paint(const Widget& widget) {
  std::cout << "draw: " << widget.draw() << std::endl;
}

int main() {
  Button button("save");
  Label label("rank");
  std::unique_ptr<Widget> a = std::make_unique<Button>("deal");
  std::unique_ptr<Widget> b = std::make_unique<Label>("ace");
  paint(button);
  paint(label);
  std::cout << "ptr: " << a->draw() << std::endl;
  std::cout << "ptr: " << b->draw() << std::endl;
  std::cout << "concrete: 2" << std::endl;
  return 0;
}`,
    check: {
      q: "What is true of a class that declares a pure virtual function and does not override it?",
      choices: [
        "The class is abstract and objects of that type cannot be created.",
        "The class can be instantiated, and the pure function returns zero.",
        "The function is no longer virtual in derived classes.",
        "The class becomes a namespace and cannot be used as a pointer type.",
      ],
      answer: 0,
      why: "A pure virtual function makes the class abstract, so only pointers and references to it are allowed.",
    },
  },
  cpp_override_specifier: {
    lede: "override after a member function requires a matching virtual function in a base. A signature mismatch is then a compile error instead of a second function that never participates in virtual calls.",
    paragraphs: [
      "Without override, a derived function that was meant to override but differs by const, a reference qualifier, or a parameter type declares a new function. Calls through the base run the base body, and the mistake shows up only when the program runs. Writing override tells the compiler to find a virtual function that this declaration actually overrides. If none matches, the translation unit is ill-formed, so the bad signature is rejected before any test executes.",
      "override is an identifier with a special meaning only in the virt-specifier sequence after a member function. It does not by itself make a function virtual; some base function must already be virtual. It may appear together with final. Placing it on a free function, or on a member that does not override, is an error. The check is compile time only and does not change the calling convention of a correct override.",
    ],
    points: [
      "Put override on every member that is intended to override.",
      "The base function must be virtual and the full signature must match.",
      "A near miss without override is invisible to virtual calls.",
      "override may be combined with final on the same function.",
    ],
    modern: "C++20 did not change the meaning of override. A virtual function may be constexpr in C++20, and a derived constexpr declaration still needs override if you want a cv-qualifier or parameter drift diagnosed at compile time.",
    code: `#include <iostream>

class Base {
 public:
  virtual ~Base() = default;
  virtual void ping(int code) const {
    std::cout << "base ping: " << code << std::endl;
  }
};

class Good : public Base {
 public:
  void ping(int code) const override {
    std::cout << "good ping: " << code << std::endl;
  }
};

class Hides : public Base {
 public:
  void ping(double code) const {
    std::cout << "hides ping: " << code << std::endl;
  }
};

int main() {
  Good good;
  Hides hides;
  Base* as_good = &good;
  Base* as_hides = &hides;
  as_good->ping(3);
  good.ping(4);
  as_hides->ping(5);
  hides.ping(6);
  std::cout << "override: checked" << std::endl;
  return 0;
}`,
    check: {
      q: "What does the override specifier require of a member function?",
      choices: [
        "The function is static and has no parameters.",
        "The function is the class destructor.",
        "The function matches a virtual function in a base class.",
        "The function is a template and cannot be virtual.",
      ],
      answer: 2,
      why: "override is valid only when the member actually overrides a base virtual function.",
    },
  },
  cpp_final_specifier: {
    lede: "final on a virtual function forbids later overrides. final on a class forbids any further derived class.",
    paragraphs: [
      "A virt-specifier final on a virtual function makes that function the final overrider. A later class that declares the same signature is ill-formed, with or without override. Use it when a later override would break an invariant the current body maintains. Callers that hold only a base pointer still perform a virtual call, unless the compiler can see the exact object type and devirtualize that call as an optimization.",
      "A class-virt-specifier final after the class name stops derivation. No further class can inherit its members, virtual or not, because no such class can be declared. final does not freeze the object, make data members const, or remove a virtual table inherited from a non-final base. A final class may still override virtual functions from that base; nothing can override them further, because nothing can derive from the final class.",
    ],
    points: [
      "Function-level final blocks later overrides of that virtual function.",
      "Class-level final blocks inheritance from that class.",
      "final is a compile-time rule, not a runtime lock on the object.",
      "A final overrider may also be marked override.",
    ],
    modern: "C++20 keeps final as a hard language rule, not an optimization hint. A compiler may devirtualize a call whose static type is a final overrider, but a further override or a class derived from a final class is ill-formed regardless of whether that optimization happens.",
    code: `#include <iostream>

class Base {
 public:
  virtual ~Base() = default;
  virtual void tag() const { std::cout << "base tag" << std::endl; }
};

class Mid : public Base {
 public:
  void tag() const final override {
    std::cout << "mid tag" << std::endl;
  }
};

class Gate final {
 public:
  void open(int code) const {
    std::cout << "gate: " << code << std::endl;
  }
};

static void show(const Base& item) {
  item.tag();
}

int main() {
  Mid mid;
  Gate gate;
  Base* ptr = &mid;
  show(mid);
  ptr->tag();
  gate.open(1);
  gate.open(2);
  std::cout << "final: closed" << std::endl;
  return 0;
}`,
    check: {
      q: "What does final on a class prevent?",
      choices: [
        "Any use of that class as a local variable.",
        "Calling its non-virtual member functions.",
        "Copying an object of that class.",
        "Declaring another class that derives from it.",
      ],
      answer: 3,
      why: "A final class cannot be used as a base. The restriction is checked when a derived class is declared.",
    },
  },
  cpp_creational_design_patterns: {
    lede: "Creational patterns decide which concrete type is built and which code performs that construction. Callers then work with a stable product type instead of naming every implementation.",
    paragraphs: [
      "The creational entries in the Gang of Four catalog are Singleton, Factory Method, Abstract Factory, Builder, and Prototype. They do not share one base class. They share a maintenance problem: construction scattered through call sites has to change in many places when a new product appears. A free function, a virtual factory method, or a clone operation gathers that choice. The caller receives a stable type and does not name the concrete class at the use site.",
      "Builder fits when a product is assembled in steps and a single constructor argument list would be long or order-sensitive. Prototype copies a live instance instead of starting from raw parameters. Singleton limits a type to one instance. None of these is a standard-library facility. C++ expresses them with constructors, virtual functions, and smart pointers. Return std::unique_ptr to a base when a heap product must hide its concrete type and transfer ownership in the type system.",
    ],
    points: [
      "Creational patterns separate selecting a concrete type from using it.",
      "Factory Method and Abstract Factory hand back a product interface.",
      "Prototype copies a live object; Builder assembles one in steps.",
      "Prefer std::unique_ptr when ownership of a heap product is transferred.",
    ],
    modern: "C++20 parenthesized aggregate initialization, written as Type(a, b), can construct an aggregate that has no user-declared constructor. A creational function may still return std::unique_ptr<Base> to that object; the initialization rule does not replace a virtual factory.",
    code: `#include <iostream>
#include <memory>
#include <string>

class Piece {
 public:
  virtual ~Piece() = default;
  virtual const char* name() const = 0;
};

class Pawn : public Piece {
 public:
  const char* name() const override { return "pawn"; }
};

class Rook : public Piece {
 public:
  const char* name() const override { return "rook"; }
};

static std::unique_ptr<Piece> make_piece(const std::string& kind) {
  if (kind == "rook") {
    return std::make_unique<Rook>();
  }
  return std::make_unique<Pawn>();
}

static void place(const std::string& kind) {
  std::unique_ptr<Piece> piece = make_piece(kind);
  std::cout << "placed: " << piece->name() << std::endl;
}

int main() {
  place("pawn");
  place("rook");
  place("other");
  std::cout << "creator: free function" << std::endl;
  return 0;
}`,
    check: {
      q: "What problem do creational patterns isolate from the rest of the program?",
      choices: [
        "Which concrete type is constructed, and where that choice lives.",
        "The CPU cache line size of the finished object.",
        "Whether the translation unit uses modules or headers.",
        "The numeric range of int on the target platform.",
      ],
      answer: 0,
      why: "Creational patterns keep the decision of which concrete type to build in one place, away from code that only uses the product.",
    },
  },
  cpp_singleton_design_pattern: {
    lede: "A Meyers singleton returns a function-local static instance, so the object is created on the first call and that initialization is thread-safe. The sample keeps construction private and deletes copying.",
    paragraphs: [
      "The function-local static lives inside the instance function. The first caller runs the constructor, later callers receive the same object, and C++ guarantees that this initialization is safe if several threads race into the function. The constructor is private, the copy operations are deleted, and client code can obtain the object only through the accessor. Printing the address once is unnecessary: comparing two references with operator& shows they name one object.",
      "One instance is a constraint, not a goal by itself. A mutable process-wide object hides lifetime, couples distant call sites, and leaves no parameter a test can replace. Prefer passing a normal object, or a reference to an interface, into the functions that need it. Reach for a singleton only when the program truly has one shared resource whose lifetime matches the process, and keep the mutable surface small. The sample stores a tag and a counter to show that both references observe the same state.",
    ],
    points: [
      "Use a function-local static for the single instance.",
      "Initialization of that local static is thread-safe.",
      "Delete copy construction and copy assignment.",
      "Treat a mutable process-wide singleton as a design smell.",
    ],
    modern: "A function-local static is the C++ mechanism for one lazily constructed instance, and its initialization is thread-safe. C++20 constinit can force constant initialization of a namespace-scope object, but it does not make a mutable process-wide singleton a sound design. Global mutable singletons are usually a design smell: they hide lifetime, couple distant call sites, and leave no seam for a test to substitute state.",
    code: `#include <iostream>
#include <string>

class Registry {
 public:
  static Registry& instance() {
    static Registry obj;
    return obj;
  }

  void set_tag(const std::string& tag) { tag_ = tag; }
  const std::string& tag() const { return tag_; }
  void bump() { bumps_ += 1; }
  int bumps() const { return bumps_; }

 private:
  Registry() : tag_("boot"), bumps_(0) {
    std::cout << "ctor: once" << std::endl;
  }
  Registry(const Registry&) = delete;
  Registry& operator=(const Registry&) = delete;

  std::string tag_;
  int bumps_;
};

int main() {
  Registry& first = Registry::instance();
  Registry& second = Registry::instance();
  first.set_tag("live");
  second.bump();
  second.bump();
  std::cout << "same: " << std::boolalpha << (&first == &second) << std::endl;
  std::cout << "tag: " << first.tag() << std::endl;
  std::cout << "bumps: " << second.bumps() << std::endl;
  std::cout << "access: function-local static" << std::endl;
  return 0;
}`,
    check: {
      q: "Why is a function-local static the usual C++ implementation of a singleton?",
      choices: [
        "It allocates a new object on every call and returns it by value.",
        "It creates the object on first use, and that initialization is thread-safe.",
        "It stores the instance in a header as a mutable global with external linkage.",
        "It makes the object consteval and forbids runtime reads.",
      ],
      answer: 1,
      why: "A function-local static is initialized once, on first control flow through the declaration, and that initialization is safe across threads.",
    },
  },
  cpp_factory_method_design_pattern: {
    lede: "Factory Method lets a base creator defer the concrete product to an overridable method. The creator's other code calls that method and works only with the product interface.",
    paragraphs: [
      "A factory method is a virtual function whose job is construction. The base creator defines an operation, such as deal, that needs a product but does not name the concrete class. Each derived creator overrides the factory method and returns its own product. Adding a product means adding a creator, not editing every call site that already holds a creator reference. The sample uses two creators and one product base so the virtual call is the whole decision.",
      "Return the product as std::unique_ptr to the base so ownership is visible and the concrete destructor runs through the virtual destructor. A factory method that returns a raw pointer forces every caller to remember who deletes it. The creator can also do work around construction, such as logging the product name, without knowing which derived class it built. That surrounding algorithm is what separates Factory Method from a bare constructor call.",
    ],
    points: [
      "The factory method is virtual and returns a product interface.",
      "Derived creators each construct one concrete product.",
      "Client code calls the creator and does not name the product class.",
      "Return std::unique_ptr so ownership and destruction stay typed.",
    ],
    modern: "C++20 concepts can constrain a template that stores a creator, for example by requiring std::derived_from<Creator, Dealer>. The factory method itself remains a virtual call, so the product is still chosen at run time.",
    code: `#include <iostream>
#include <memory>

class Card {
 public:
  virtual ~Card() = default;
  virtual const char* label() const = 0;
};

class Ace : public Card {
 public:
  const char* label() const override { return "ace"; }
};

class King : public Card {
 public:
  const char* label() const override { return "king"; }
};

class Dealer {
 public:
  virtual ~Dealer() = default;
  void deal() const {
    std::unique_ptr<Card> card = make();
    std::cout << "dealt: " << card->label() << std::endl;
  }

 protected:
  virtual std::unique_ptr<Card> make() const = 0;
};

class AceDealer : public Dealer {
 protected:
  std::unique_ptr<Card> make() const override {
    return std::make_unique<Ace>();
  }
};

class KingDealer : public Dealer {
 protected:
  std::unique_ptr<Card> make() const override {
    return std::make_unique<King>();
  }
};

int main() {
  AceDealer aces;
  KingDealer kings;
  const Dealer& first = aces;
  const Dealer& second = kings;
  first.deal();
  second.deal();
  first.deal();
  std::cout << "factory: virtual make" << std::endl;
  return 0;
}`,
    check: {
      q: "In Factory Method, which function does a derived creator override?",
      choices: [
        "The destructor of the standard string type.",
        "A non-virtual function that always returns void.",
        "The virtual method that constructs the concrete product.",
        "operator new for the whole process.",
      ],
      answer: 2,
      why: "The derived creator overrides the factory method. Shared code in the base calls that method and uses the product through the base interface.",
    },
  },
  cpp_abstract_factory_design_pattern: {
    lede: "Abstract Factory builds a family of related products so a client can request each part without mixing concrete types from different families.",
    paragraphs: [
      "An abstract factory is a base with one creation method per product in the family. A concrete factory implements every method and returns objects that are meant to be used together. The client depends on the factory interface and the product interfaces, not on WinButton or MacCheck by name. Switching family is a matter of constructing a different factory and passing that object into the same client function.",
      "The pattern is heavier than Factory Method because each family multiplies types: one factory plus one class per product. Use it when mixing parts from two families would be wrong, not when there is only a single product. The sample family is a button and a check. render takes a Factory reference, asks for both products, and prints them. A Win factory never returns a Mac product, because the client never names those classes.",
    ],
    points: [
      "One factory interface declares a method for each product in the family.",
      "A concrete factory implements the whole family together.",
      "Client code depends on interfaces, not on family class names.",
      "Use the pattern when mixing families would break an invariant.",
    ],
    modern: "C++20 std::derived_from can static_assert that a concrete factory derives from the abstract factory inside a template wrapper. The family is still selected by which factory object the caller passes at run time.",
    code: `#include <iostream>
#include <memory>

class Button {
 public:
  virtual ~Button() = default;
  virtual const char* paint() const = 0;
};

class Check {
 public:
  virtual ~Check() = default;
  virtual const char* paint() const = 0;
};

class WinButton : public Button { public: const char* paint() const override { return "win-button"; } };
class WinCheck : public Check { public: const char* paint() const override { return "win-check"; } };
class MacButton : public Button { public: const char* paint() const override { return "mac-button"; } };
class MacCheck : public Check { public: const char* paint() const override { return "mac-check"; } };

class Factory {
 public:
  virtual ~Factory() = default;
  virtual std::unique_ptr<Button> button() const = 0;
  virtual std::unique_ptr<Check> check() const = 0;
};

class WinFactory : public Factory {
 public:
  std::unique_ptr<Button> button() const override {
    return std::make_unique<WinButton>();
  }
  std::unique_ptr<Check> check() const override {
    return std::make_unique<WinCheck>();
  }
};

class MacFactory : public Factory {
 public:
  std::unique_ptr<Button> button() const override {
    return std::make_unique<MacButton>();
  }
  std::unique_ptr<Check> check() const override {
    return std::make_unique<MacCheck>();
  }
};

static void render(const Factory& factory) {
  auto button = factory.button();
  auto check = factory.check();
  std::cout << "button: " << button->paint() << std::endl;
  std::cout << "check: " << check->paint() << std::endl;
}

int main() {
  WinFactory win;
  MacFactory mac;
  render(win);
  render(mac);
  std::cout << "family: paired" << std::endl;
  return 0;
}`,
    check: {
      q: "What does an abstract factory provide that a single factory method does not?",
      choices: [
        "A way to skip constructors for built-in types.",
        "Compile-time evaluation of every product.",
        "Removal of all virtual functions from the program.",
        "A matched set of products from one family.",
      ],
      answer: 3,
      why: "Each concrete factory builds every product in one family, so the client can take a button and a check that belong together.",
    },
  },
  cpp_prototype_design_pattern: {
    lede: "Prototype creates a new object by copying a live instance through a virtual clone operation. The client does not need the concrete constructor or the concrete type name.",
    paragraphs: [
      "A prototype base declares a virtual clone function that returns a new object with the same state. Each concrete type overrides clone and copies its own fields. The client holds a base pointer or reference, asks for a clone, and keeps using the base interface. That matters when the object was configured at run time and rebuilding it from raw arguments would duplicate that setup logic.",
      "The clone must be a deep copy of anything the new object is supposed to own. Copying a pointer aliases the original buffer, so a later write shows up in both objects. Returning std::unique_ptr<Base> makes the owner obvious. A covariant raw pointer return, Base* versus Derived*, still compiles, but every caller then has a manual delete. The sample changes the original after cloning and prints both labels so the copy is visibly independent.",
    ],
    points: [
      "clone is virtual and returns a new object of the dynamic type.",
      "The client clones through the base and does not name the concrete type.",
      "Own the copy with std::unique_ptr rather than a bare new.",
      "Copy owned state deeply if the clone must not share it.",
    ],
    modern: "C++20 does not add a language clone operator. A virtual clone that returns std::unique_ptr<Base> remains the usual prototype. Covariant raw returns are still legal and still put deletion on the caller.",
    code: `#include <iostream>
#include <memory>
#include <string>

class Note {
 public:
  virtual ~Note() = default;
  virtual std::unique_ptr<Note> clone() const = 0;
  virtual void show() const = 0;
  virtual void retitle(const std::string& body) = 0;
};

class TextNote : public Note {
 public:
  explicit TextNote(std::string body) : body_(std::move(body)) {}
  std::unique_ptr<Note> clone() const override {
    return std::make_unique<TextNote>(body_);
  }
  void show() const override {
    std::cout << "note: " << body_ << std::endl;
  }
  void retitle(const std::string& body) override { body_ = body; }

 private:
  std::string body_;
};

int main() {
  TextNote original("ace");
  std::unique_ptr<Note> copy = original.clone();
  original.retitle("king");
  std::cout << "original: " << std::endl;
  original.show();
  std::cout << "clone: " << std::endl;
  copy->show();
  copy->retitle("queen");
  std::cout << "after clone edit: " << std::endl;
  original.show();
  copy->show();
  return 0;
}`,
    check: {
      q: "What does a prototype's clone operation do?",
      choices: [
        "It returns a separate object copied from a live instance.",
        "It moves the original into a null state and returns a reference to it.",
        "It registers the object as a process-wide singleton.",
        "It converts the object into a compile-time template parameter.",
      ],
      answer: 0,
      why: "clone constructs a new object from the existing one. Later changes to either object stay local when the copy owns its own state.",
    },
  },
  cpp_structural_design_pattern: {
    lede: "Structural patterns describe how classes and objects are composed into larger structures. The sample is an adapter: a new interface in front of a type whose interface does not match the caller.",
    paragraphs: [
      "The structural catalog includes Adapter, Bridge, Composite, Decorator, Facade, Flyweight, and Proxy. Each one arranges existing types rather than choosing how to construct a product. Adapter makes one interface look like another. Bridge splits an abstraction from an implementation so they can vary separately. Composite treats a leaf and a group through the same interface. Decorator adds behavior by wrapping. Facade offers a narrow entry to a subsystem. Proxy stands in for another object and controls access to it.",
      "The sample adapts a sensor that reports whole degrees Fahrenheit into a caller that wants Celsius. The adapter owns the sensor and does the conversion in one place, so the caller never sees the Fahrenheit reading. Integer arithmetic is used so the result for 212 degrees is exactly 100. This is composition, not inheritance from the sensor: the wrapper delegates, translates the result, and prints both the raw reading and the converted value.",
    ],
    points: [
      "Structural patterns compose types rather than selecting a constructor.",
      "Adapter translates one interface into the interface a caller already uses.",
      "Facade, decorator, and proxy are different ways of wrapping.",
      "Prefer composition when the wrapper must change the meaning of a result.",
    ],
    modern: "C++20 std::span is a non-owning view of a contiguous sequence. It is a structural adapter over a buffer: it changes how a caller passes the sequence, and it does not own or extend the lifetime of those elements.",
    code: `#include <iostream>

class FahrenheitSensor {
 public:
  int read() const { return 212; }
};

class CelsiusAdapter {
 public:
  int raw() const { return sensor_.read(); }
  int read() const { return (sensor_.read() - 32) * 5 / 9; }

 private:
  FahrenheitSensor sensor_;
};

static void report(const CelsiusAdapter& adapted) {
  std::cout << "fahrenheit: " << adapted.raw() << std::endl;
  std::cout << "celsius: " << adapted.read() << std::endl;
}

int main() {
  CelsiusAdapter adapted;
  report(adapted);
  int again = adapted.read();
  std::cout << "again: " << again << std::endl;
  std::cout << "pattern: adapter" << std::endl;
  return 0;
}`,
    check: {
      q: "Which structural pattern makes an existing type look like a different interface?",
      choices: [
        "Singleton, because it limits the type to one instance.",
        "Adapter, because it translates calls for the client.",
        "Factory Method, because it virtualizes construction.",
        "Memento, because it stores a snapshot.",
      ],
      answer: 1,
      why: "Adapter wraps an existing type and presents the operations the caller expects. Construction-selection patterns do a different job.",
    },
  },
  cpp_facade_design_pattern: {
    lede: "A facade is a single type that runs a subsystem in a fixed order. Callers invoke the facade instead of driving every subsystem object themselves.",
    paragraphs: [
      "Facade is a structural pattern. The subsystem types stay available for code that needs their full interface, and the facade adds a narrow operation that sequences the common path. In the sample, a buffer fill and a codec run are separate steps. Player::play calls them in order and prints one result. Client code that only wants playback never mentions Buffer or Codec. That is the point of the pattern: fewer dependencies at the call site, not fewer types in the program.",
      "A facade does not have to be the only way into the subsystem, and it does not have to hide those types in a private implementation. If every new feature is stuffed into the facade, the type becomes a second copy of the subsystem. Keep the facade method as the common sequence, and let specialized callers use the parts directly. The sample keeps Buffer and Codec concrete and public inside Player so the delegation is visible in one screen of code.",
    ],
    points: [
      "The facade method calls subsystem operations in a set order.",
      "Callers that want the common path depend on the facade only.",
      "Subsystem types can remain usable for specialized callers.",
      "Do not move every subsystem operation onto the facade.",
    ],
    modern: "C++20 modules can export one facade class from a module interface while the subsystem headers stay in the module implementation. The pattern is still an ordinary member function that forwards to other objects.",
    code: `#include <iostream>
#include <string>

class Buffer {
 public:
  void fill(const std::string& bytes) {
    bytes_ = bytes;
    std::cout << "buffer: " << bytes_ << std::endl;
  }
  const std::string& bytes() const { return bytes_; }

 private:
  std::string bytes_;
};

class Codec {
 public:
  void run(const std::string& bytes) const {
    std::cout << "codec: " << bytes.size() << std::endl;
  }
};

class Player {
 public:
  void play(const std::string& bytes) {
    buffer_.fill(bytes);
    codec_.run(buffer_.bytes());
    std::cout << "facade: playing" << std::endl;
  }

 private:
  Buffer buffer_;
  Codec codec_;
};

int main() {
  Player player;
  player.play("ace");
  player.play("king-of-hearts");
  std::cout << "calls: facade only" << std::endl;
  return 0;
}`,
    check: {
      q: "What does a facade change for the caller of a common operation?",
      choices: [
        "The caller must construct and sequence every subsystem object.",
        "The caller invokes one type that runs the subsystem steps.",
        "The caller replaces virtual dispatch with a preprocessor macro.",
        "The caller turns the subsystem into a function-local static.",
      ],
      answer: 1,
      why: "The facade owns the sequence. The caller issues one operation instead of calling each subsystem type itself.",
    },
  },
  cpp_iterator_design_pattern: {
    lede: "An iterator walks the elements of a collection without exposing how those elements are stored. The sample uses a cursor with has and next over a fixed array.",
    paragraphs: [
      "The iterator object holds the position, and the collection creates that cursor. Client code asks whether an element remains and then takes the next one. It never indexes the array and never names the array member. That split matters when the storage later changes from a fixed array to a linked structure: the cursor's has and next stay the same, and the loop in main does not. The pattern is about the interface of traversal, not about a particular container.",
      "A C++ range modeled by begin and end is the standard-library form of the same idea. Pointers into an array already behave as iterators, and algorithms accept them. A hand-written cursor is still appropriate when the walk is not a contiguous index, for example a filtered view or a tree in preorder. The sample keeps the cursor on the stack, prints each value, and stops when has returns false. The loop is bounded by the collection size, which is four.",
    ],
    points: [
      "The cursor stores position; the collection creates the cursor.",
      "Client code uses has and next, not the underlying storage.",
      "A different container can keep the same traversal calls.",
      "Standard begin/end iterators are this pattern in library form.",
    ],
    modern: "C++20 ranges and sentinels generalize the iterator pair: end may be a different type than the iterator. A hand-written cursor remains valid, and concepts such as std::input_iterator can constrain a template that accepts one.",
    code: `#include <iostream>

class Bag {
 public:
  Bag() : data_{3, 8, 1, 5}, size_(4) {}

  class Cursor {
   public:
    Cursor(const int* ptr, const int* end) : ptr_(ptr), end_(end) {}
    bool has() const { return ptr_ != end_; }
    int next() {
      int value = *ptr_;
      ++ptr_;
      return value;
    }

   private:
    const int* ptr_;
    const int* end_;
  };

  Cursor cursor() const { return Cursor(data_, data_ + size_); }
  int size() const { return size_; }

 private:
  int data_[4];
  int size_;
};

int main() {
  Bag bag;
  Bag::Cursor walk = bag.cursor();
  int seen = 0;
  int total = 0;
  while (walk.has()) {
    int value = walk.next();
    std::cout << "item: " << value << std::endl;
    total += value;
    seen += 1;
  }
  std::cout << "seen: " << seen << std::endl;
  std::cout << "total: " << total << std::endl;
  std::cout << "size: " << bag.size() << std::endl;
  return 0;
}`,
    check: {
      q: "What does the iterator hide from the loop that consumes it?",
      choices: [
        "The element type, which must be void.",
        "Whether the program is allowed to return from main.",
        "The container's storage layout and index arithmetic.",
        "The need to stop after the last element.",
      ],
      answer: 2,
      why: "The loop uses the cursor operations. It does not mention the array or compute indexes into it.",
    },
  },
  cpp_mediator_design_pattern: {
    lede: "A mediator is the only object colleagues use to reach each other. Each colleague sends a message to the hub, and the hub decides who else is involved.",
    paragraphs: [
      "Without a mediator, each colleague holds references to the others and the number of links grows with every new participant. The mediator replaces that mesh with one hub. A seat knows the hub and its own name. It does not know how many other seats exist. The hub receives the sender name and the text, then prints the relay. In a larger program the hub would forward to the other colleagues; the sample prints the relay so the indirection is visible without a second network of pointers.",
      "The mediator can become a large switch if every feature lands in one function. Keep the hub responsible for routing, and keep domain behavior on the colleagues. The sample is intentionally small: two seats, one hub, two messages. Both messages go through Table::send. There is no call from Seat to Seat. That missing call is the pattern. The hub also counts messages so the program can print how many relays it performed.",
    ],
    points: [
      "Colleagues talk to the mediator, not to each other.",
      "The hub is the place that knows the participants.",
      "Routing stays on the hub; domain work stays on the colleagues.",
      "A new colleague does not require a link to every existing one.",
    ],
    modern: "C++20 std::bind_front can prebind a colleague id onto a member function when the hub stores callbacks. It does not create a mediator for you; the hub object is still explicit code.",
    code: `#include <iostream>
#include <string>

class Table {
 public:
  void send(const std::string& from, const std::string& text) {
    relays_ += 1;
    std::cout << "relay: " << from << " says " << text << std::endl;
  }
  int relays() const { return relays_; }

 private:
  int relays_ = 0;
};

class Seat {
 public:
  Seat(std::string name, Table& hub) : name_(std::move(name)), hub_(hub) {}
  void say(const std::string& text) const { hub_.send(name_, text); }
  const std::string& name() const { return name_; }

 private:
  std::string name_;
  Table& hub_;
};

int main() {
  Table hub;
  Seat north("north", hub);
  Seat south("south", hub);
  north.say("ace");
  south.say("king");
  std::cout << "seat: " << north.name() << std::endl;
  std::cout << "seat: " << south.name() << std::endl;
  std::cout << "relays: " << hub.relays() << std::endl;
  return 0;
}`,
    check: {
      q: "In the mediator pattern, how do colleagues communicate?",
      choices: [
        "Each colleague calls the other colleagues directly.",
        "They write to a shared global string with no coordinating object.",
        "They send through one hub that performs the relay.",
        "They inherit from each other so calls resolve by overload.",
      ],
      answer: 2,
      why: "Colleagues depend on the mediator. The hub receives the message and is the only place that knows how to relay it.",
    },
  },
  cpp_memento_design_pattern: {
    lede: "Memento saves a snapshot of an object's state so a later call can restore it. The caretaker stores the snapshot and does not read the fields inside it.",
    paragraphs: [
      "The originator owns the state and is the only type that creates or applies a memento. The memento is a value object with the fields required to restore that state, and nothing else. The caretaker holds mementos in the order they were taken and hands one back when the user undoes. It does not increment the originator's fields itself. That split keeps the originator's invariants in one class: any rule about a legal value lives in Editor, not in the object that happens to store the snapshot.",
      "A memento should store values, not views of someone else's memory. A pointer or a std::span saved inside the snapshot aliases the live object, so a later mutation changes the supposed history. The sample stores an int. Editor::type replaces the value, save copies it into a Memento, and restore writes that copy back. After two edits, restoring the first snapshot returns the editor to the earlier value. The caretaker only holds Memento values and passes them to restore.",
    ],
    points: [
      "The originator creates and applies the snapshot.",
      "The caretaker stores mementos and does not inspect their fields.",
      "Store values that are sufficient to restore, not aliases of live state.",
      "Restore writes the saved value back through the originator.",
    ],
    modern: "C++20 std::bit_cast can copy an object's representation into another trivially copyable type, but that is not a memento. A memento stores the selected value state the originator needs, not padding bytes.",
    code: `#include <iostream>
#include <vector>

class Editor {
 public:
  class Memento {
    friend class Editor;

   public:
    Memento(const Memento&) = default;

   private:
    explicit Memento(int value) : value_(value) {}
    int value_;
  };

  void type(int value) { value_ = value; }
  Memento save() const { return Memento(value_); }
  void restore(const Memento& snap) { value_ = snap.value_; }
  int value() const { return value_; }

 private:
  int value_ = 0;
};

int main() {
  Editor editor;
  std::vector<Editor::Memento> history;
  editor.type(4);
  history.push_back(editor.save());
  std::cout << "saved: " << editor.value() << std::endl;
  editor.type(9);
  history.push_back(editor.save());
  std::cout << "edited: " << editor.value() << std::endl;
  editor.type(15);
  std::cout << "latest: " << editor.value() << std::endl;
  editor.restore(history[0]);
  std::cout << "restored: " << editor.value() << std::endl;
  std::cout << "history: " << history.size() << std::endl;
  return 0;
}`,
    check: {
      q: "Which type is allowed to read the fields stored inside a memento?",
      choices: [
        "Any caller that can see the caretaker.",
        "The originator that created the snapshot.",
        "The container that holds the history, via a public data member.",
        "A global function that casts the memento to int.",
      ],
      answer: 1,
      why: "The originator creates the memento and applies it. The caretaker only stores and returns the snapshot.",
    },
  },
  cpp_observer_design_pattern: {
    lede: "Observer registers dependents on a subject. When the subject's value changes, it calls each dependent with the new value.",
    paragraphs: [
      "The subject stores observers and does not know what they do with the value. Each observer implements one update function. attach adds an observer, set_value stores the new reading and then notify walks the list. The sample uses a fixed array of four slots so ownership stays on the stack: the observers outlive the notifications, and the subject holds plain pointers that it does not delete. That is a deliberate lifetime rule. If an observer is destroyed first, the pointer dangles.",
      "Detach is part of the pattern. After the first notification, the sample clears the second slot and notifies again, so only the remaining observer prints. A real list would erase the pointer, not leave a hole, and would define what happens if an observer detaches itself during notify. Keep that reentrancy rule explicit. The sample's second pass prints one line from the meter and skips the null slot, then prints how many observers were called.",
    ],
    points: [
      "The subject keeps a list of dependents and notifies them on change.",
      "Observers implement the update operation; the subject does not know their work.",
      "Document who owns the observer objects and who may delete them.",
      "Detach removes a dependent so later notifications skip it.",
    ],
    modern: "C++20 std::erase_if can drop expired std::weak_ptr observers from a std::vector in one call. The standard library still has no observer type; the subscription list is your class.",
    code: `#include <iostream>

class Observer {
 public:
  virtual ~Observer() = default;
  virtual void on_value(int value) = 0;
};

class Subject {
 public:
  void attach(Observer* observer) {
    if (count_ < 4) {
      slots_[count_] = observer;
      count_ += 1;
    }
  }
  void detach_at(int index) {
    if (index >= 0 && index < count_) {
      slots_[index] = nullptr;
    }
  }
  void set_value(int value) {
    value_ = value;
    notify();
  }

 private:
  void notify() {
    for (int i = 0; i < count_; ++i) {
      if (slots_[i] != nullptr) {
        slots_[i]->on_value(value_);
      }
    }
  }
  Observer* slots_[4] = {};
  int count_ = 0;
  int value_ = 0;
};

class Meter : public Observer {
 public:
  explicit Meter(const char* name) : name_(name) {}
  void on_value(int value) override {
    std::cout << "meter: " << name_ << " " << value << std::endl;
  }

 private:
  const char* name_;
};

int main() {
  Subject subject;
  Meter left("left");
  Meter right("right");
  subject.attach(&left);
  subject.attach(&right);
  subject.set_value(10);
  subject.detach_at(1);
  subject.set_value(12);
  std::cout << "observer: notified" << std::endl;
  return 0;
}`,
    check: {
      q: "What does the subject do when its observed value changes?",
      choices: [
        "It copies itself into each observer by value slicing.",
        "It calls the update operation on each registered observer.",
        "It writes the value into a private file and exits.",
        "It converts the observers into a single derived class.",
      ],
      answer: 1,
      why: "notify walks the registered observers and calls the update function with the new value.",
    },
  },
  cpp_state_design_pattern: {
    lede: "State lets an object change behavior by swapping the state object it delegates to. The context stays the caller's type; the state objects implement each mode.",
    paragraphs: [
      "The context holds a pointer to the current state and forwards play to it. Each state class implements handle and may tell the context to switch to a different state. The sample starts in Playing. Each play increments a counter and prints the mode. On the second play the counter reaches 2 and Playing replaces itself with Done. A third play prints the done line and does not increment further. The states are stack objects owned by main, and the context stores pointers, so both states must outlive the calls.",
      "Use the pattern when behavior changes by mode and those modes have different follow-up transitions. A chain of if statements on an enum also works and is clearer when there are two modes and no extra data. State objects earn their keep when each mode carries data or when new modes should be added without editing a single switch. The sample keeps the transition inside Playing, which is the mode that knows the limit, rather than inside main.",
    ],
    points: [
      "The context delegates the operation to the current state object.",
      "A state may replace the context's current state during the operation.",
      "The caller keeps using the context and does not name the new mode.",
      "Stack-allocated states must outlive the context's pointers to them.",
    ],
    modern: "C++20 std::variant plus std::visit can represent a closed set of states without a virtual hierarchy. The classic State object remains useful when new states are added by derivation without editing a variant.",
    code: `#include <iostream>

class Turn;

class State {
 public:
  virtual ~State() = default;
  virtual void handle(Turn& turn) = 0;
};

class Turn {
 public:
  void set(State* state) { state_ = state; }
  void play() { state_->handle(*this); }
  int step() const { return step_; }
  void advance() { step_ += 1; }

 private:
  State* state_ = nullptr;
  int step_ = 0;
};

class Done : public State {
 public:
  void handle(Turn& turn) override {
    std::cout << "state: done step " << turn.step() << std::endl;
  }
};

class Playing : public State {
 public:
  explicit Playing(Done* done) : done_(done) {}
  void handle(Turn& turn) override {
    turn.advance();
    std::cout << "state: playing step " << turn.step() << std::endl;
    if (turn.step() >= 2) {
      turn.set(done_);
    }
  }

 private:
  Done* done_;
};

int main() {
  Done done;
  Playing playing(&done);
  Turn turn;
  turn.set(&playing);
  turn.play();
  turn.play();
  turn.play();
  std::cout << "final step: " << turn.step() << std::endl;
  return 0;
}`,
    check: {
      q: "How does the State pattern change an object's behavior?",
      choices: [
        "It recompiles main with a different enum each time.",
        "It edits the caller's source when a transition happens.",
        "It swaps the function's template arguments at run time.",
        "It delegates to a replaceable state object.",
      ],
      answer: 3,
      why: "The context keeps one operation and forwards it to whichever state object is current. A state may install a different state.",
    },
  },
  cpp_stratergy_design_pattern: {
    lede: "Strategy gives a context a replaceable policy object. The context calls the policy; swapping the policy changes the result without changing the context's type.",
    paragraphs: [
      "The sample policy is a two-argument choice: one concrete type returns the greater value, the other returns the lesser. Chooser stores a pointer to the policy and apply forwards the two numbers. Main installs MaxPolicy, prints the result, then installs MinPolicy and prints again. The call site that supplies 4 and 9 does not change. That is the pattern: the algorithm is an object, so it can be selected at run time and passed in from outside.",
      "If the policy is known at compile time, a template parameter is a strategy with no virtual call. Use the virtual form when the choice depends on input, configuration, or a test that substitutes a fake policy. Own the policy clearly. The sample keeps both policies on the stack and stores a pointer in the context, so the policies must live at least as long as the calls. A context that should own the policy can store std::unique_ptr<Policy> instead.",
    ],
    points: [
      "The context calls a policy interface instead of hard-coding the algorithm.",
      "A different policy object changes the result at run time.",
      "A template parameter is the compile-time form of the same split.",
      "The policy object's lifetime must cover every call through it.",
    ],
    modern: "C++20 std::invocable can constrain a template policy so a callable that does not accept the two arguments fails at the call site. That is the static strategy. The virtual policy in the sample stays for a choice made at run time.",
    code: `#include <iostream>

class Policy {
 public:
  virtual ~Policy() = default;
  virtual int pick(int left, int right) const = 0;
};

class MaxPolicy : public Policy {
 public:
  int pick(int left, int right) const override {
    return left > right ? left : right;
  }
};

class MinPolicy : public Policy {
 public:
  int pick(int left, int right) const override {
    return left < right ? left : right;
  }
};

class Chooser {
 public:
  explicit Chooser(const Policy* policy) : policy_(policy) {}
  void set(const Policy* policy) { policy_ = policy; }
  int apply(int left, int right) const { return policy_->pick(left, right); }

 private:
  const Policy* policy_;
};

int main() {
  MaxPolicy max_policy;
  MinPolicy min_policy;
  Chooser chooser(&max_policy);
  std::cout << "max: " << chooser.apply(4, 9) << std::endl;
  chooser.set(&min_policy);
  std::cout << "min: " << chooser.apply(4, 9) << std::endl;
  std::cout << "max again: " << max_policy.pick(2, 8) << std::endl;
  std::cout << "policy: swapped" << std::endl;
  return 0;
}`,
    check: {
      q: "What does the context store in the Strategy pattern?",
      choices: [
        "A replaceable policy that implements the algorithm.",
        "A copy of main's command line.",
        "The source text of every derived class.",
        "A preprocessor flag that selects the algorithm before preprocessing.",
      ],
      answer: 0,
      why: "The context holds a policy object and forwards the operation to it. Replacing the policy changes the algorithm.",
    },
  },
  cpp_template_method_design_pattern: {
    lede: "Template Method puts the steps of an algorithm in one base function and lets derived classes override selected steps. The order of steps stays in the base.",
    paragraphs: [
      "The base function make is non-virtual and calls the hooks in a fixed order: heat, brew, then pour. heat and pour have base bodies. brew is pure virtual, so a concrete drink must supply it. Tea and Coffee each override brew and may override pour. A caller with a Drink reference runs make and cannot reorder the steps. That is different from Strategy, where the whole algorithm is replaced. Here the skeleton is fixed and the hooks vary.",
      "The name of the pattern is not a C++ function template. No template parameter is involved. The word template means the base method is a mold for the algorithm. Keep the skeleton non-virtual so a derived class cannot quietly skip a step; override only the hooks that are documented as extension points. The sample prints each step with the drink name so the shared order and the different brew lines are both visible.",
    ],
    points: [
      "The skeleton method is non-virtual and calls the steps in order.",
      "Derived classes override hooks, not the skeleton.",
      "This pattern is not a C++ function template.",
      "A pure virtual hook forces each concrete class to supply that step.",
    ],
    modern: "C++20 constexpr virtual functions allow a hook to be constexpr, and a constant expression can run the skeleton when the dynamic type is known. The skeleton still calls the hooks in the order written in the base. That feature does not turn the pattern into a C++ template.",
    code: `#include <iostream>

class Drink {
 public:
  virtual ~Drink() = default;
  void make() const {
    heat();
    brew();
    pour();
    std::cout << "skeleton: done" << std::endl;
  }

 protected:
  virtual void heat() const {
    std::cout << "heat: water" << std::endl;
  }
  virtual void brew() const = 0;
  virtual void pour() const {
    std::cout << "pour: cup" << std::endl;
  }
};

class Tea : public Drink {
 protected:
  void brew() const override { std::cout << "brew: tea" << std::endl; }
};

class Coffee : public Drink {
 protected:
  void brew() const override { std::cout << "brew: coffee" << std::endl; }
  void pour() const override { std::cout << "pour: mug" << std::endl; }
};

static void serve(const Drink& drink) { drink.make(); }

int main() {
  Tea tea;
  Coffee coffee;
  serve(tea);
  serve(coffee);
  std::cout << "pattern: template method" << std::endl;
  return 0;
}`,
    check: {
      q: "In Template Method, where is the order of the algorithm steps defined?",
      choices: [
        "In each derived class, which must repeat the full sequence.",
        "In the non-virtual base method that calls the hooks.",
        "In a C++ function template parameter list.",
        "In the caller, which invokes heat, brew, and pour itself.",
      ],
      answer: 1,
      why: "The base skeleton calls the steps in a fixed order. Derived classes replace hooks and do not reorder the skeleton.",
    },
  },
  cpp_visitor_design_pattern: {
    lede: "Visitor adds an operation across a set of element types without editing those types for every new operation. The element accepts a visitor, and the visitor overloads on the concrete element.",
    paragraphs: [
      "The first virtual call is accept on the element. The element's override calls visit with *this, and that second call selects the visitor overload for the concrete type. Together the two calls are double dispatch: the element type and the visitor type both affect which body runs. The sample elements are Face and Pip. RankVisitor prints a different label for each. Adding a new operation, such as a serializer, means a new visitor. The element classes gain no new method for that operation.",
      "The tradeoff is symmetric. A new element type forces every visitor to grow a new visit overload, so the set of element types should be the stable one and the set of operations the one that grows. The visitor sees the concrete class, so it can use that class's public members. Keep those members sufficient for the operations you expect. The sample stores a rank on each card and the visitor only reads it.",
    ],
    points: [
      "accept on the element calls visit with the concrete object.",
      "The second virtual call selects the visitor overload.",
      "A new operation is a new visitor when the element set is stable.",
      "A new element type requires every existing visitor to change.",
    ],
    modern: "C++20 std::visit on a std::variant is a closed visitor: every alternative is known where the variant is defined. An open hierarchy still uses accept and visit, because a new derived class would otherwise require editing the variant.",
    code: `#include <iostream>

class Face;
class Pip;

class Visitor {
 public:
  virtual ~Visitor() = default;
  virtual void visit(Face& card) = 0;
  virtual void visit(Pip& card) = 0;
};

class Card {
 public:
  virtual ~Card() = default;
  virtual void accept(Visitor& visitor) = 0;
};

class Face : public Card {
 public:
  explicit Face(int rank) : rank_(rank) {}
  void accept(Visitor& visitor) override { visitor.visit(*this); }
  int rank() const { return rank_; }

 private:
  int rank_;
};

class Pip : public Card {
 public:
  explicit Pip(int rank) : rank_(rank) {}
  void accept(Visitor& visitor) override { visitor.visit(*this); }
  int rank() const { return rank_; }

 private:
  int rank_;
};

class RankVisitor : public Visitor {
 public:
  void visit(Face& card) override {
    std::cout << "face: " << card.rank() << std::endl;
  }
  void visit(Pip& card) override {
    std::cout << "pip: " << card.rank() << std::endl;
  }
};

int main() {
  Face face(13);
  Pip pip(5);
  RankVisitor ranks;
  Card* cards[2] = {&face, &pip};
  for (Card* card : cards) {
    card->accept(ranks);
  }
  std::cout << "visitor: double dispatch" << std::endl;
  return 0;
}`,
    check: {
      q: "Why does Visitor use two virtual calls for one operation?",
      choices: [
        "The first call selects the element type and the second selects the visitor overload.",
        "The first call writes a file and the second call reads it back.",
        "Both calls are required by the preprocessor before the function exists.",
        "One call is the constructor and the other is a deallocation.",
      ],
      answer: 0,
      why: "accept dispatches to the concrete element, which calls visit on the visitor. That second virtual call binds the visitor overload for that element type.",
    },
  },
  cpp_behavioural_design_patterns: {
    lede: "Behavioral patterns describe how objects share responsibility for an algorithm or a communication path. The sample is a command: an object that stores one request and can run it later.",
    paragraphs: [
      "The behavioral group includes Chain of Responsibility, Command, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, and Visitor. They are not variations of one interface. Chain passes a request along handlers. Command turns a request into an object. Observer and Mediator move notifications. State and Strategy swap behavior. Template Method fixes a sequence. Visitor adds operations. Iterator walks a structure. Memento snapshots state. Learning the group means knowing which communication problem each one names.",
      "The sample separates the moment a request is chosen from the moment it runs. Draw and Erase implement run. Invoker stores a pointer and execute calls it. Main submits a draw command, runs it, then switches to erase and runs that. The invoker never mentions drawing or erasing. That is the behavioral split: the sender and the operation are different objects. A larger command would also store the arguments the operation needs, so execute takes no extra parameters from the invoker.",
    ],
    points: [
      "Behavioral patterns assign communication or algorithm responsibility.",
      "Command stores a request so it can be run, queued, or replaced.",
      "The invoker executes the command and does not know the concrete work.",
      "Other behavioral patterns solve notification, state, and traversal problems.",
    ],
    modern: "C++20 coroutines, written with co_await, can suspend a function and resume it later. They do not replace command, observer, or state objects. Use a coroutine only when a function actually needs to suspend.",
    code: `#include <iostream>

class Command {
 public:
  virtual ~Command() = default;
  virtual void run() = 0;
};

class Draw : public Command {
 public:
  explicit Draw(int rank) : rank_(rank) {}
  void run() override {
    std::cout << "command: draw " << rank_ << std::endl;
  }

 private:
  int rank_;
};

class Erase : public Command {
 public:
  explicit Erase(int rank) : rank_(rank) {}
  void run() override {
    std::cout << "command: erase " << rank_ << std::endl;
  }

 private:
  int rank_;
};

class Invoker {
 public:
  void submit(Command* command) { command_ = command; }
  void execute() const {
    if (command_ != nullptr) {
      command_->run();
    }
  }

 private:
  Command* command_ = nullptr;
};

int main() {
  Draw draw(14);
  Erase erase(14);
  Invoker invoker;
  invoker.submit(&draw);
  invoker.execute();
  invoker.submit(&erase);
  invoker.execute();
  std::cout << "behavioral: command" << std::endl;
  return 0;
}`,
    check: {
      q: "What does a command object represent?",
      choices: [
        "A request that can be stored and executed later.",
        "The only legal way to declare a virtual destructor.",
        "A preprocessor branch selected with #if.",
        "A thread pool that starts inside the constructor.",
      ],
      answer: 0,
      why: "Command reifies one request as an object with an execute operation. The invoker runs that object without naming the concrete work.",
    },
  },
  cpp_files_streams: {
    lede: "File streams are iostreams bound to a file. ofstream writes, ifstream reads, and fstream can do either depending on the open mode.",
    paragraphs: [
      "std::ofstream and std::ifstream live in <fstream> and use the same formatted operators as std::cout and std::cin. Opening deck_note.txt with std::ios::out and std::ios::trunc creates or replaces the file. The insertion operator writes characters, and std::endl flushes a newline into that file, not only onto the terminal. The ofstream destructor closes the file when the object leaves its scope. Closing before the read matters: a buffered write that is still sitting in the stream would otherwise be invisible to the following ifstream.",
      "After the writer is destroyed, an ifstream opens the same name with std::ios::in. The extraction operator reads the suit word, the name word, and the rank integer that were written. A failed open sets the failbit; this program checks the stream and still prints a confirmation line either way, and main returns 0. Streams do not throw on failure unless you call exceptions on the stream. The sample uses the boolean state explicitly so a missing file is a printed status, not an uncaught error.",
    ],
    points: [
      "ofstream writes a file and ifstream reads one.",
      "Open modes such as trunc and in select the direction and replacement behavior.",
      "Destroy or close the writer before another stream reads the same file.",
      "Check the stream state; failure does not throw unless you ask it to.",
    ],
    modern: "C++20 does not replace file streams with std::format. Bytes still move through std::ofstream and std::ifstream. std::filesystem, available since C++17, can report file_size or exists around those streams, but it does not read the text for you.",
    code: `#include <fstream>
#include <iostream>
#include <string>

int main() {
  const char* path = "deck_note.txt";
  {
    std::ofstream out;
    out.open(path, std::ios::out | std::ios::trunc);
    if (!out) {
      std::cout << "write status: failed" << std::endl;
      std::cout << "confirm: deck_note.txt not written" << std::endl;
      return 0;
    }
    out << "suit" << ' ' << "spades" << std::endl;
    out << 14 << std::endl;
    std::cout << "write status: ok" << std::endl;
  }
  std::ifstream in;
  in.open(path, std::ios::in);
  std::string kind;
  std::string name;
  int rank = 0;
  if (in) {
    in >> kind >> name >> rank;
  }
  std::cout << "read kind: " << kind << std::endl;
  std::cout << "read name: " << name << std::endl;
  std::cout << "read rank: " << rank << std::endl;
  std::cout << "read status: " << std::boolalpha << static_cast<bool>(in)
            << std::endl;
  std::cout << "confirm: deck_note.txt written and read" << std::endl;
  return 0;
}`,
    check: {
      q: "Why does the sample destroy the ofstream before opening the ifstream on the same file?",
      choices: [
        "So the buffered write is flushed and the file is closed before the read.",
        "Because ifstream can only open a file that has never been created.",
        "Because std::endl is illegal on an ofstream.",
        "So the rank is converted into a pointer.",
      ],
      answer: 0,
      why: "Leaving the ofstream scope flushes and closes it. The ifstream then sees the bytes that were written.",
    },
  },
  cpp_reading_from_file: {
    lede: "Reading a file with getline keeps each line, including spaces, in a std::string. The stream becomes false when no more characters can be extracted.",
    paragraphs: [
      "operator>> stops at whitespace, so it is the wrong tool for a line that contains spaces. std::getline reads until the newline, discards that newline, and stores the rest. The sample first writes two full lines to deck_note.txt with an ofstream, closes that stream by ending its block, then opens an ifstream on the same name. The read loop calls getline and prints every line it obtains. A counter stops the loop if the file were unexpectedly long, so the sample cannot spin.",
      "After getline fails, the stream has eofbit if it reached the end, and usually failbit as well, because the failed extraction did not store a new line. That state is not an exception. Test the stream in the loop condition and, if you need the reason, call eof and fail after the loop. Clear the state before reusing the stream for another read. The program prints both flags and a confirmation that the same process wrote and read deck_note.txt.",
    ],
    points: [
      "Use getline when the line may contain spaces.",
      "Write and close the file in the same process before reading it.",
      "A failed getline sets the stream to a false state, often with eofbit.",
      "Bound the read loop so a bad stream cannot spin forever.",
    ],
    modern: "C++20 std::string::starts_with can classify a line after getline without a hand-written prefix loop. The read itself is still std::getline on an ifstream; starts_with only inspects the string you already extracted.",
    code: `#include <fstream>
#include <iostream>
#include <string>

int main() {
  const char* path = "deck_note.txt";
  {
    std::ofstream out(path, std::ios::out | std::ios::trunc);
    if (!out) {
      std::cout << "write status: failed" << std::endl;
      std::cout << "confirm: deck_note.txt not written" << std::endl;
      return 0;
    }
    out << "first: ace of spades" << std::endl;
    out << "second: king of hearts" << std::endl;
    std::cout << "write status: ok" << std::endl;
  }
  std::ifstream in(path);
  std::string line;
  int count = 0;
  while (count < 8 && std::getline(in, line)) {
    std::cout << "line: " << line << std::endl;
    if (line.starts_with("first:")) {
      std::cout << "kind: opening" << std::endl;
    }
    count += 1;
  }
  std::cout << "count: " << count << std::endl;
  std::cout << "eof: " << std::boolalpha << in.eof() << std::endl;
  std::cout << "fail: " << in.fail() << std::endl;
  std::cout << "confirm: deck_note.txt written and read" << std::endl;
  return 0;
}`,
    check: {
      q: "Why does the sample use getline instead of operator>> for these records?",
      choices: [
        "getline is the only function that can open a path.",
        "The lines contain spaces that operator>> would split.",
        "operator>> cannot read from an ifstream.",
        "getline disables eofbit for the rest of the process.",
      ],
      answer: 1,
      why: "operator>> stops at whitespace. getline stores the rest of the line, spaces included, and drops the newline delimiter.",
    },
  },
  cpp_exceptions_handling: {
    lede: "An exception leaves the function through the callers until a matching handler runs. The sample throws std::runtime_error and prints the message from what().",
    paragraphs: [
      "throw constructs an exception object and starts stack unwinding. Destructors of automatic objects run as each frame exits. A handler matches by type: catch (const std::runtime_error& ex) handles that type and publicly derived types. Catch by const reference so you do not slice a derived exception and do not copy more than the reference. ex.what() returns the message stored in the runtime_error. The sample prints that C string. There is no catch (...) in the program, because an ellipsis handler would swallow the message.",
      "Use exceptions for failures that the immediate caller should not have to check on every line, such as a violated precondition in a parser. Do not use them for ordinary control flow that is easier to read as a branch. A function that cannot throw may be marked noexcept; if it does throw, std::terminate runs. The sample calls rank_of with ace, which returns 14, then with an empty string, which throws. The handler prints the message and main continues so the process can return 0.",
    ],
    points: [
      "throw starts stack unwinding toward a matching handler.",
      "Catch std::runtime_error by const reference and print what().",
      "Do not hide the message behind a catch-all ellipsis.",
      "Destructors of local objects run during unwinding.",
    ],
    modern: "C++20 does not add a new exception type for this case. It does let you use concepts to reject a type before a function body would throw, and std::uncaught_exceptions, added earlier, still reports how many exceptions are in flight during a destructor.",
    code: `#include <iostream>
#include <stdexcept>
#include <string>

static int rank_of(const std::string& text) {
  if (text.empty()) {
    throw std::runtime_error("empty rank");
  }
  if (text == "ace") {
    return 14;
  }
  if (text == "king") {
    return 13;
  }
  throw std::runtime_error("unknown rank");
}

int main() {
  try {
    int ace = rank_of("ace");
    std::cout << "ace: " << ace << std::endl;
    int king = rank_of("king");
    std::cout << "king: " << king << std::endl;
    int missing = rank_of("");
    std::cout << "missing: " << missing << std::endl;
  } catch (const std::runtime_error& ex) {
    std::cout << "error: " << ex.what() << std::endl;
  }
  std::cout << "status: handled" << std::endl;
  return 0;
}`,
    check: {
      q: "How should the handler observe the message inside std::runtime_error?",
      choices: [
        "Catch a built-in int and ignore the exception object.",
        "Call std::abort inside the constructor before the message exists.",
        "Catch const std::runtime_error& and print what().",
        "Use catch (...) and print a fixed string that drops what().",
      ],
      answer: 2,
      why: "what() returns the message. Catching the type by const reference keeps that message available without slicing.",
    },
  },
  cpp_dynamic_memory: {
    lede: "Dynamic storage lasts until you release it. new pairs with delete, new[] pairs with delete[], and std::unique_ptr releases its object in a destructor.",
    paragraphs: [
      "new T(args) allocates storage, constructs one T, and returns a pointer. delete runs the destructor and frees that storage. new T[n] constructs n objects, and only delete[] is the matching release. Mixing them is undefined behavior. delete on a null pointer is defined and does nothing; deleting the same non-null pointer twice is undefined. Every successful new in the sample has one matching delete on the same path, before any later code can return.",
      "A raw pointer does not say who owns it. std::unique_ptr does: one owner, movable, and the destructor calls delete. std::make_unique constructs the object and the smart pointer together, including if a later constructor in the same full-expression throws. The sample allocates one Node with new, an array with new[], and a third Node with make_unique. It prints each value, deletes the raw allocations, and lets the unique_ptr destructor release the last node when main returns.",
    ],
    points: [
      "Pair new with delete and new[] with delete[].",
      "A raw pointer has no owner unless your code documents one.",
      "std::unique_ptr releases its object in its destructor.",
      "std::make_unique ties the allocation to that owner immediately.",
    ],
    modern: "C++20 adds std::make_unique_for_overwrite, which default-initializes instead of value-initializing. For an int array that means the ints are not zeroed. Write every element before you read it. Ordinary make_unique remains the right call when you want value initialization.",
    code: `#include <iostream>
#include <memory>

class Node {
 public:
  explicit Node(int value) : value_(value) {}
  int value() const { return value_; }

 private:
  int value_;
};

int main() {
  Node* raw = new Node(7);
  std::cout << "raw: " << raw->value() << std::endl;
  delete raw;
  raw = nullptr;

  int* block = new int[4]{4, 5, 6, 7};
  int sum = 0;
  for (int i = 0; i < 4; ++i) {
    sum += block[i];
  }
  std::cout << "sum: " << sum << std::endl;
  delete[] block;
  block = nullptr;

  std::unique_ptr<Node> owned = std::make_unique<Node>(11);
  std::cout << "unique: " << owned->value() << std::endl;
  std::cout << "null delete: skipped" << std::endl;
  return 0;
}`,
    check: {
      q: "Which release matches an allocation from new int[n]?",
      choices: [
        "free on the pointer, with no destructor calls.",
        "delete on the pointer, without the array form.",
        "No release, because arrays use automatic storage.",
        "delete[] on that pointer.",
      ],
      answer: 3,
      why: "new[] is paired with delete[]. delete without the brackets is the match for a single-object new.",
    },
  },
  cpp_move_semantics: {
    lede: "A move constructor takes an rvalue and steals its resources, leaving the source in a valid state you define. std::move is only a cast to an rvalue reference; it does not move anything by itself.",
    paragraphs: [
      "std::move returns a T&& so overload resolution can select a constructor that takes T&&. The move constructor in the sample initializes its std::string from the source string, prints the transferred text, and then assigns the source string to none. After that, the source is safe to destroy and safe to print through label. Copy construction is a separate function: it duplicates the text and leaves the source unchanged. The program copies a named object, then moves that same object, so both constructors print.",
      "Pass an rvalue when you are finished with the source and the type owns a buffer, a file, or a smart pointer. Do not move an object you still need to read, unless the type documents the moved-from value. Returned prvalues are often constructed in place, so a move constructor is a poor counter for those returns. The explicit std::move from a named local is not elided. The sample also moves into hold, which takes Packet by value, so the parameter is move-constructed.",
    ],
    points: [
      "std::move casts to an rvalue reference and does not steal resources itself.",
      "The move constructor performs the transfer and should leave the source valid.",
      "Copy and move are different constructors; a named lvalue copies.",
      "An explicit move from a named object is not mandatory copy elision.",
    ],
    modern: "C++20 adds std::move in more library wording only as the same cast, and it adds std::is_nothrow_convertible_v plus better constrained algorithms. Mark a move constructor noexcept when it cannot throw so containers can use it during reallocation; the sample does that.",
    code: `#include <iostream>
#include <string>
#include <utility>

class Packet {
 public:
  explicit Packet(std::string body) : body_(std::move(body)) {
    std::cout << "construct: " << body_ << std::endl;
  }
  Packet(const Packet& other) : body_(other.body_) {
    std::cout << "copy: " << body_ << std::endl;
  }
  Packet(Packet&& other) noexcept : body_(std::move(other.body_)) {
    std::cout << "move: " << body_ << std::endl;
    other.body_ = "none";
  }
  Packet& operator=(const Packet&) = delete;
  Packet& operator=(Packet&&) = delete;
  const std::string& label() const { return body_; }

 private:
  std::string body_;
};

static void hold(Packet pkt) {
  std::cout << "hold: " << pkt.label() << std::endl;
}

int main() {
  Packet original("ace");
  Packet copied(original);
  std::cout << "after copy: " << original.label() << std::endl;
  Packet moved(std::move(original));
  std::cout << "after move: " << original.label() << std::endl;
  hold(std::move(moved));
  std::cout << "result: transferred" << std::endl;
  return 0;
}`,
    check: {
      q: "What does std::move do?",
      choices: [
        "It casts its argument to an rvalue reference so a move operation can be selected.",
        "It allocates a new object and deep-copies every byte.",
        "It deletes the object and sets the pointer to null.",
        "It marks the type noexcept and skips the constructor.",
      ],
      answer: 0,
      why: "std::move does not transfer resources. The selected move constructor does, after overload resolution sees the rvalue reference.",
    },
  },
  cpp_namespaces: {
    lede: "A namespace groups names and prevents collisions. Qualification with :: selects which group you mean, and a using-declaration imports one name into the current scope.",
    paragraphs: [
      "Two translation units can both define a function named score if they put it in different namespaces. deck::score and table::score are different functions. A namespace alias is another name for an existing namespace, not a copy of its contents. Nested namespaces are named deck::cards. A using-declaration such as using table::score brings that one function into the block, so an unqualified call inside the block finds it. It does not import the rest of table.",
      "Argument-dependent lookup also searches the namespaces associated with the argument types. In the sample, weight(card) finds deck::weight because the argument type deck::Card lives in deck, even though main did not write deck:: on that call. The qualified call deck::weight is the same function, written out explicitly. ADL is why operators and swap are found for types in their own namespaces. It is also why a common name in a user namespace can surprise you. Prefer qualification when the call would otherwise be ambiguous.",
    ],
    points: [
      "Namespaces partition names so identical identifiers can coexist.",
      ":: qualification and namespace aliases select a group.",
      "A using-declaration imports one name, not an entire namespace.",
      "ADL searches namespaces associated with the argument types.",
    ],
    modern: "C++20 modules change how declarations are exported from a translation unit, but exported names still live in namespaces. namespace deck::cards, allowed since C++17, remains the way to open a nested namespace, including inside a module.",
    code: `#include <iostream>

namespace deck {
struct Card {
  int rank;
};

int score(int rank) { return rank * 2; }

int weight(Card card) { return card.rank + 1; }

namespace cards {
int faces() { return 13; }
}
}  // namespace deck

namespace table {
int score(int rank) { return rank + 10; }
}  // namespace table

namespace alias = deck;

int main() {
  std::cout << "deck: " << deck::score(5) << std::endl;
  std::cout << "table: " << table::score(5) << std::endl;
  std::cout << "alias: " << alias::score(5) << std::endl;
  std::cout << "faces: " << deck::cards::faces() << std::endl;
  deck::Card card{12};
  std::cout << "adl: " << weight(card) << std::endl;
  std::cout << "qualified: " << deck::weight(card) << std::endl;
  {
    using table::score;
    std::cout << "using: " << score(5) << std::endl;
  }
  std::cout << "rooted: " << ::deck::score(3) << std::endl;
  return 0;
}`,
    check: {
      q: "What does argument-dependent lookup use to find an unqualified function?",
      choices: [
        "Only the names imported by a using-directive in the global namespace.",
        "The namespaces associated with the types of the arguments.",
        "The most recently opened namespace in the file, ignoring argument types.",
        "The preprocessor symbol _ADL.",
      ],
      answer: 1,
      why: "ADL examines namespaces tied to the argument types. That is why weight(card) can find deck::weight when card is a deck::Card.",
    },
  },
  cpp_templates: {
    lede: "A template is a pattern the compiler instantiates for each set of arguments it needs. Function templates and class templates are both compile-time mechanisms, not runtime polymorphism.",
    paragraphs: [
      "The function template add is written once and instantiated for int when main calls add(2, 5). The compiler generates that specialization from the template body. A class template Hold stores a T and is instantiated as Hold<int>. If two arguments to add have different types, deduction fails unless you write an explicit template argument or a second parameter. Templates are instantiated where they are used, so the definition must be visible, which is why template libraries are header-based unless you explicitly instantiate them.",
      "A constraint limits which arguments are valid. std::integral on twice rejects a floating type at the point of the call, with a constraint diagnostic, instead of failing later inside the body. The abbreviated form std::integral auto on triple is a C++20 function template as well. Constraints do not make the function virtual and they do not exist at run time. The sample calls the integer forms only, prints each result, and reads the value back out of Hold.",
    ],
    points: [
      "The compiler instantiates a template for the arguments you use.",
      "Function templates deduce type arguments from the call.",
      "A class template stamps out a distinct class for each argument.",
      "A constraint rejects a bad argument with a constraint failure.",
    ],
    modern: "C++20 concepts are the standard way to constrain a template. std::integral and the abbreviated syntax integral auto are concepts, not base classes. A requires clause can express a constraint that no single standard concept names.",
    code: `#include <concepts>
#include <iostream>

template <typename T>
T add(T left, T right) {
  return left + right;
}

template <std::integral T>
T twice(T value) {
  return value + value;
}

int triple(std::integral auto value) { return value * 3; }

template <typename T>
class Hold {
 public:
  explicit Hold(T value) : value_(value) {}
  T get() const { return value_; }

 private:
  T value_;
};

int main() {
  std::cout << "add: " << add(2, 5) << std::endl;
  std::cout << "add chars: " << add(20, 3) << std::endl;
  std::cout << "twice: " << twice(21) << std::endl;
  std::cout << "triple: " << triple(7) << std::endl;
  Hold<int> box(8);
  std::cout << "box: " << box.get() << std::endl;
  std::cout << "instantiated: int" << std::endl;
  return 0;
}`,
    check: {
      q: "When does the compiler generate a function from a function template?",
      choices: [
        "Once per process, the first time any thread starts.",
        "When the template is instantiated for a particular set of arguments.",
        "When the linker rewrites the function into a virtual call.",
        "When the preprocessor includes <iostream>.",
      ],
      answer: 1,
      why: "A function template is a pattern. Instantiation generates a function for the concrete template arguments used by the program.",
    },
  },
  cpp_preprocessor: {
    lede: "The preprocessor rewrites tokens before the compiler parses the translation unit. Macros, conditional inclusion, and predefined macros are that earlier step.",
    paragraphs: [
      "An object-like macro replaces a name with tokens. A function-like macro takes arguments and should parenthesize those arguments in the replacement so operator precedence does not change the meaning. The stringizing operator # turns a macro argument into a string literal. The token-paste operator ## glues two tokens into one, which is how JOIN(rank, Ace) becomes the identifier rankAce. None of these replacements know about C++ scopes, types, or overloads. A macro is not a function and it is not a template.",
      "Conditional inclusion keeps or drops source text. #ifndef and #define are the classic include guard, shown here around a constant. #if tests an integer constant expression of preprocessor tokens. __cplusplus expands to 202002L when the translation unit is compiled as C++20. __VA_OPT__ is the C++20 way to insert tokens only when a variadic macro actually received extra arguments. The sample prints both the one-argument and two-argument forms so the optional plus sign is either absent or present.",
    ],
    points: [
      "Macros rewrite tokens before C++ parsing and have no type checking.",
      "Parenthesize macro parameters in the replacement list.",
      "# stringizes an argument and ## pastes tokens.",
      "#if and include guards include or drop source text.",
    ],
    modern: "C++20 adds __VA_OPT__ in variadic macros. The replacement inside __VA_OPT__ is included only when __VA_ARGS__ is not empty. #elifdef and #elifndef are C++23, so a C++20 program still writes #elif defined.",
    code: `#include <iostream>

#ifndef LESSON_NOTE
#define LESSON_NOTE 7
#endif

#define SUIT "spades"
#define SCALE(x) ((x) * 2)
#define STR(x) #x
#define JOIN(a, b) a##b
#define PICK(a, ...) a __VA_OPT__(+) __VA_ARGS__

int main() {
#if LESSON_NOTE > 0
  std::cout << "note: " << LESSON_NOTE << std::endl;
#else
  std::cout << "note: missing" << std::endl;
#endif
#ifdef SUIT
  std::cout << "suit: " << SUIT << std::endl;
#endif
#ifndef EXTRA_FLAG
  std::cout << "extra: off" << std::endl;
#endif
  std::cout << "scale: " << SCALE(21) << std::endl;
  std::cout << "str: " << STR(deck_note) << std::endl;
  int JOIN(rank, Ace) = 14;
  std::cout << "rankAce: " << rankAce << std::endl;
  std::cout << "pick two: " << PICK(3, 4) << std::endl;
  std::cout << "pick one: " << PICK(8) << std::endl;
  std::cout << "cplusplus: " << __cplusplus << std::endl;
  return 0;
}`,
    check: {
      q: "What does __VA_OPT__(tokens) do in a C++20 variadic macro?",
      choices: [
        "It always deletes the macro from the translation unit.",
        "It includes the tokens only when the variadic arguments are non-empty.",
        "It runs the tokens at runtime on a second thread.",
        "It converts the macro into a virtual function.",
      ],
      answer: 1,
      why: "__VA_OPT__ expands its contents only when __VA_ARGS__ received at least one argument. With no extra argument, those tokens are omitted.",
    },
  },
  cpp_signal_handling: {
    lede: "A signal is an asynchronous notification identified by an integer. std::signal registers a handler, and this program models that dispatch with an ordinary function call so it can exit 0.",
    paragraphs: [
      "std::signal is declared in <csignal> and returns the previous handler. The handler type is void (*)(int). SIG_DFL restores the default action and SIG_IGN ignores the signal. A handler for a real asynchronous signal must not throw. It should only touch a volatile std::sig_atomic_t or call async-signal-safe functions. std::raise delivers a signal to the current process. SIGKILL cannot be caught, blocked, or ignored.",
      "This sample does not call std::raise, and it does not install a handler for SIGINT, SIGTERM, or SIGKILL. Instead, install stores a function pointer the way a registration table would, and dispatch calls that pointer with a signal number on the ordinary call stack. The handler may therefore use iostreams, which a real asynchronous handler must not do. The program prints the numeric values of SIGINT and SIGTERM and dispatches those integers through the model.",
    ],
    points: [
      "std::signal registers a handler for a signal number.",
      "A real asynchronous handler must stay within async-signal-safe work.",
      "SIGKILL cannot be caught or ignored.",
      "The sample calls a model dispatcher and does not raise a fatal signal.",
    ],
    modern: "C++20 does not replace std::signal. It still has no standard facility that turns a signal into a std::jthread interruption. Signal registration remains the C API in <csignal>, and any C++ object you touch from a real handler is outside what that API allows.",
    code: `#include <csignal>
#include <iostream>

using Handler = void (*)(int);

static void remember(int signum) {
  std::cout << "modeled signum: " << signum << std::endl;
}

class Table {
 public:
  void install(Handler handler) { slot_ = handler; }
  void dispatch(int signum) const {
    if (slot_ != nullptr) {
      slot_(signum);
    } else {
      std::cout << "modeled signum: none" << std::endl;
    }
  }
  bool installed() const { return slot_ != nullptr; }

 private:
  Handler slot_ = nullptr;
};

int main() {
  Table table;
  std::cout << "api: std::signal(int, void (*)(int))" << std::endl;
  std::cout << "sigint value: " << SIGINT << std::endl;
  std::cout << "sigterm value: " << SIGTERM << std::endl;
  std::cout << "installed before: " << std::boolalpha << table.installed()
            << std::endl;
  table.install(&remember);
  std::cout << "installed after: " << table.installed() << std::endl;
  table.dispatch(SIGINT);
  table.dispatch(SIGTERM);
  std::cout << "status: modeled" << std::endl;
  return 0;
}`,
    check: {
      q: "What does this sample do with SIGINT and SIGTERM?",
      choices: [
        "It passes their numeric values to an ordinary function that models a handler.",
        "It calls std::raise on both signals and then on SIGKILL.",
        "It terminates the process with the default SIGINT action.",
        "It blocks those signals with a TCP socket.",
      ],
      answer: 0,
      why: "The integers are handed to a function pointer on the normal call stack. The program never calls std::raise.",
    },
  },
  cpp_multithreading: {
    lede: "std::thread starts a function on another thread. Join that thread before the std::thread object is destroyed, or the destructor calls std::terminate.",
    paragraphs: [
      "The constructor of std::thread calls the callable on a new thread of execution. Arguments are copied into the thread unless you wrap a reference on purpose. The sample avoids shared mutable data: each thread writes its own int, and main reads those ints only after join. join blocks until that thread finishes. After join, the std::thread object is no longer joinable. Destroying a joinable std::thread calls std::terminate, so every thread in the sample is joined and none is detached. Detach would let main return while the worker still ran.",
      "The work is a bounded loop that sums a function of the index. Three ranges cover 0 through 600, and a serial call over the same range checks the total. The threads do not print, because unsynchronized writes to std::cout interleave characters and are a data race on the stream. C++ offers a mutex when threads must share a structure. This lesson keeps the result slots separate so the only synchronization is the join itself.",
    ],
    points: [
      "std::thread starts work that runs concurrently with the caller.",
      "join waits for that work and must happen before the thread object dies.",
      "A joinable thread's destructor calls std::terminate.",
      "Do not write shared data, including std::cout, without synchronization.",
    ],
    modern: "C++20 std::jthread joins in its destructor and can carry a std::stop_token. The sample uses std::thread and an explicit join so the wait point is visible in main. jthread would not remove the need to synchronize shared data.",
    code: `#include <iostream>
#include <thread>

static int span_sum(int from, int to) {
  int sum = 0;
  for (int i = from; i < to; ++i) {
    int extra = (i % 4) + 1;
    sum += extra;
  }
  return sum;
}

int main() {
  int left = 0;
  int right = 0;
  int tail = 0;
  std::thread first([&] { left = span_sum(0, 200); });
  std::thread second([&] { right = span_sum(200, 400); });
  std::thread third([&] { tail = span_sum(400, 600); });
  first.join();
  second.join();
  third.join();
  int parallel = left + right + tail;
  int serial = span_sum(0, 600);
  std::cout << "left: " << left << std::endl;
  std::cout << "right: " << right << std::endl;
  std::cout << "tail: " << tail << std::endl;
  std::cout << "parallel: " << parallel << std::endl;
  std::cout << "serial: " << serial << std::endl;
  std::cout << "match: " << std::boolalpha << (parallel == serial) << std::endl;
  return 0;
}`,
    check: {
      q: "What happens if a joinable std::thread is destroyed?",
      choices: [
        "The thread is detached and main is guaranteed to wait.",
        "std::terminate is called.",
        "The remaining statements in main are skipped and the process returns 0.",
        "The callable is restarted on the same object.",
      ],
      answer: 1,
      why: "std::thread's destructor calls std::terminate when the thread is still joinable. join or detach first; this lesson joins.",
    },
  },
  cpp_web_programming: {
    lede: "HTTP messages are text on a byte stream: a request line, headers, and an optional body. The sample parses a request line into a struct and builds a response without listening on a port.",
    paragraphs: [
      "A request line has a method, a target, and a version, separated by spaces, as in GET /health HTTP/1.1. The sample stores those three fields on Request. route looks at the method and the target and fills a Response with a status code, a reason phrase, and a body. GET /health becomes 200, POST /deal becomes 201, and anything else becomes 404. A real server would read bytes from an accepted connection until the header block ends, then write the status line, headers, and body back on that connection.",
      "Nothing in this program opens a socket, binds an address, or accepts a client. Those steps belong to the operating system interface and would block if no client arrived. Web libraries and frameworks sit on top of that interface and hand you a request object shaped like the struct in the sample. Printing the status and body shows the decision the program made from the request line alone. Header parsing, chunked bodies, and TLS are further layers on the same byte stream, not different kinds of C++ objects.",
    ],
    points: [
      "A request line holds method, target, and version.",
      "A response holds a status code, a reason, and a body.",
      "Routing is a function from the request fields to that response.",
      "This program does not bind a port or accept a connection.",
    ],
    modern: "C++20 std::string::starts_with can test a target prefix after the request line is parsed. The language still has no HTTP type. C++20 networking is not part of the standard; a portable program keeps using a library or the platform socket API.",
    code: `#include <iostream>
#include <sstream>
#include <string>

struct Request {
  std::string method;
  std::string target;
  std::string version;
};

struct Response {
  int status = 0;
  std::string reason;
  std::string body;
};

static Request parse_request_line(const std::string& line) {
  Request req;
  std::istringstream in(line);
  in >> req.method >> req.target >> req.version;
  return req;
}

static Response route(const Request& req) {
  Response res;
  if (req.method == "GET" && req.target == "/health") {
    res.status = 200;
    res.reason = "OK";
    res.body = "ready";
  } else if (req.method == "POST" && req.target == "/deal") {
    res.status = 201;
    res.reason = "Created";
    res.body = "dealt";
  } else {
    res.status = 404;
    res.reason = "Not Found";
    res.body = "missing";
  }
  return res;
}

static void serve(const std::string& line) {
  Request req = parse_request_line(line);
  Response res = route(req);
  std::cout << "method: " << req.method << std::endl;
  std::cout << "target: " << req.target << std::endl;
  std::cout << "status: " << res.status << std::endl;
  std::cout << "body: " << res.body << std::endl;
}

int main() {
  serve("GET /health HTTP/1.1");
  serve("POST /deal HTTP/1.1");
  serve("GET /missing HTTP/1.1");
  std::cout << "transport: not opened" << std::endl;
  return 0;
}`,
    check: {
      q: "What does this program do with an HTTP request line?",
      choices: [
        "It opens a listening socket and blocks until a browser connects.",
        "It parses method, target, and version, then fills a response object.",
        "It sends the line to the preprocessor as a macro.",
        "It treats the line as a signal number and raises it.",
      ],
      answer: 1,
      why: "The sample is the message model only. parse_request_line splits the line, and route chooses a status and body. No port is opened.",
    },
  },
  cpp_socket_programming: {
    lede: "A POSIX socket is a descriptor for a communications endpoint. This lesson models the address and the byte buffer those calls would use, and it does not open a descriptor.",
    paragraphs: [
      "socket creates a descriptor for a domain, a type, and a protocol. AF_INET with SOCK_STREAM is a TCP byte stream; SOCK_DGRAM is a UDP datagram. bind attaches a local address, listen marks a stream socket as passive, and accept returns a new descriptor for one connection. connect is the active-open call used by a client. send and recv move bytes on a connected stream. close releases the descriptor. A sockaddr_in stores the family, the port in network byte order from htons, and an IPv4 address.",
      "The sample never calls those functions, so it cannot block in accept or fail because a port is busy. Endpoint stores a host string and a port number, which is the information a sockaddr_in would carry after you convert it to text. StreamBuffer records the local endpoint, a peer endpoint, and an inbound payload. accept_model fills that record the way an application would after a successful accept and recv, and main prints the fields.",
    ],
    points: [
      "socket, bind, listen, accept, connect, send, recv, and close are the core calls.",
      "SOCK_STREAM is a byte stream; SOCK_DGRAM is a datagram socket.",
      "A sockaddr_in holds family, network-order port, and an IPv4 address.",
      "The sample fills an address and buffer model and opens no descriptor.",
    ],
    modern: "C++20 has no standard socket class. std::span is a useful view of the bytes you would pass to send or recv, but the calls themselves remain platform functions. The committee's networking proposal is not part of C++20.",
    code: `#include <iostream>
#include <string>

struct Endpoint {
  std::string host;
  int port = 0;
};

struct StreamBuffer {
  Endpoint local;
  Endpoint peer;
  std::string inbound;
};

static StreamBuffer accept_model(const Endpoint& local, const std::string& payload) {
  StreamBuffer buffer;
  buffer.local = local;
  buffer.peer.host = "127.0.0.1";
  buffer.peer.port = 51000;
  buffer.inbound = payload;
  return buffer;
}

static void show(const StreamBuffer& buffer) {
  std::cout << "local: " << buffer.local.host << " " << buffer.local.port
            << std::endl;
  std::cout << "peer: " << buffer.peer.host << " " << buffer.peer.port
            << std::endl;
  std::cout << "bytes: " << buffer.inbound.size() << std::endl;
  std::cout << "payload: " << buffer.inbound << std::endl;
}

int main() {
  Endpoint local{"127.0.0.1", 4040};
  StreamBuffer first = accept_model(local, "ping");
  StreamBuffer second = accept_model(local, "deal ace");
  show(first);
  show(second);
  std::cout << "descriptor: none" << std::endl;
  return 0;
}`,
    check: {
      q: "Which call accepts one inbound TCP connection on a listening socket?",
      choices: [
        "htons, which only converts a port number to network byte order.",
        "close, which releases a descriptor.",
        "#define, which rewrites tokens.",
        "accept, which returns a new descriptor for that connection.",
      ],
      answer: 3,
      why: "accept is the passive-open call that returns a connected descriptor. The sample does not call it; the prose names the POSIX sequence.",
    },
  },
  cpp_concurrency: {
    lede: "Concurrency is correct access to shared state by more than one thread. The sample uses a latch to start workers together, an atomic counter for the total, and join for lifetime.",
    paragraphs: [
      "A data race is two accesses to the same memory location from different threads, at least one of them a write, with no intervening synchronization. The behavior is undefined. std::atomic<int> makes the increment a synchronization operation: fetch_add is one modification, not a separate read and write. The sample sums locally and publishes that total once. A mutex would be the tool if the shared object were a std::string or another structure that is not atomic.",
      "std::latch is a single-use counter. start begins at 1, both workers wait, and main counts it down so they leave the gate together. finish begins at 2, each worker counts down after publishing, and main waits until both have published. The latch does not replace join. The std::thread objects are still joinable until join runs, and destroying them early would terminate the process. The loops are a few hundred iterations. There is no sleep and no detached thread.",
    ],
    points: [
      "A data race on non-atomic shared memory is undefined behavior.",
      "std::atomic provides indivisible updates such as fetch_add.",
      "std::latch waits until a fixed number of count_down calls have happened.",
      "join every std::thread even after a latch says the work has finished.",
    ],
    modern: "C++20 adds std::latch, std::barrier, std::counting_semaphore, and std::atomic_ref. atomic::wait and atomic::notify_one can sleep a thread until an atomic changes, which is separate from the data-race rule. The sample uses fetch_add and a latch, not wait.",
    code: `#include <atomic>
#include <iostream>
#include <latch>
#include <thread>

static int chunk(int id, int from, int to) {
  int local = 0;
  for (int i = from; i < to; ++i) {
    local += (i % 5) + id;
  }
  return local;
}

int main() {
  std::latch start(1);
  std::latch finish(2);
  std::atomic<int> total{0};
  auto work = [&](int id, int from, int to) {
    start.wait();
    int local = chunk(id, from, to);
    total.fetch_add(local, std::memory_order_relaxed);
    finish.count_down();
  };
  std::thread left(work, 1, 0, 300);
  std::thread right(work, 2, 300, 600);
  start.count_down();
  finish.wait();
  left.join();
  right.join();
  int serial = chunk(1, 0, 300) + chunk(2, 300, 600);
  std::cout << "total: " << total.load() << std::endl;
  std::cout << "serial: " << serial << std::endl;
  std::cout << "match: " << std::boolalpha << (total.load() == serial)
            << std::endl;
  return 0;
}`,
    check: {
      q: "Why is the per-thread total published with fetch_add rather than total = total + local on a plain int?",
      choices: [
        "A plain shared int updated from two threads without synchronization is a data race.",
        "fetch_add starts an extra process for each addition.",
        "A plain int cannot hold a value produced by a loop.",
        "fetch_add detaches the thread so join is unnecessary.",
      ],
      answer: 0,
      why: "Two threads writing a non-atomic int with no synchronization is a data race. fetch_add on std::atomic<int> is the synchronization for that counter.",
    },
  },
  advanced_cpp_concepts: {
    lede: "The advanced end of this track is the set of mechanisms that change when work happens and who owns a resource: templates, RAII, move, exceptions, concurrency, and the C++20 compile-time tools.",
    paragraphs: [
      "RAII ties a resource to an object's lifetime: the constructor acquires it and the destructor releases it, including when an exception unwinds the stack. Move transfers that ownership instead of copying the resource. Templates and concepts generate typed code at compile time, which is a different axis from virtual dispatch. Concurrency tools make shared updates explicit. None of these replaces the others. A program uses virtual functions where the type varies at run time, templates where it varies at compile time, and RAII in both cases for resources.",
      "The sample is a small cross-section, not the whole set. consteval square can be called only as a constant expression, so the square of 6 is computed while the program is compiled. if constexpr discards the branch that does not apply to T, which is a compile-time choice inside a template. std::optional<int> is a value that may be disengaged; value() is called only after the sample assigns 4. A lambda adds one to the squared result.",
    ],
    points: [
      "RAII binds acquisition and release to construction and destruction.",
      "Move transfers ownership; a template generates code at compile time.",
      "consteval functions run only in constant expressions.",
      "if constexpr keeps one branch of a template for the actual type.",
    ],
    modern: "C++20 packages several of these tools together: concepts, ranges, coroutines, modules, consteval, and constexpr virtual functions. The sample uses consteval and if constexpr. A coroutine would be the wrong tool here because nothing in the function needs to suspend.",
    code: `#include <iostream>
#include <optional>

consteval int square(int n) { return n * n; }

template <typename T>
int widen(T value) {
  if constexpr (sizeof(T) > sizeof(char)) {
    return static_cast<int>(value) + 1;
  } else {
    return static_cast<int>(value);
  }
}

int main() {
  constexpr int squared = square(6);
  std::cout << "square: " << squared << std::endl;
  auto inc = [](int n) { return n + 1; };
  std::cout << "lambda: " << inc(squared) << std::endl;
  std::optional<int> slot;
  std::cout << "engaged: " << std::boolalpha << slot.has_value() << std::endl;
  slot = 4;
  std::cout << "slot: " << slot.value() << std::endl;
  std::cout << "widen int: " << widen(3) << std::endl;
  std::cout << "widen char: " << widen(static_cast<char>(3)) << std::endl;
  std::cout << "status: compiled sample" << std::endl;
  return 0;
}`,
    check: {
      q: "What does consteval require of square in this sample?",
      choices: [
        "The call must be a constant expression, evaluated at compile time.",
        "The function runs on a detached thread.",
        "The function is virtual and selected from a base pointer.",
        "The function can only be invoked through std::raise.",
      ],
      answer: 0,
      why: "A consteval function is an immediate function. square(6) is a constant expression, so the call is evaluated while the program is compiled.",
    },
  },
  cpp_lambda_expression: {
    lede: "A lambda is a unique closure type with a call operator. The brackets choose what the closure stores from the surrounding scope, and the parentheses are the call parameters.",
    paragraphs: [
      "An empty capture [] stores nothing and can only use its parameters and static or global names. [bias] copies bias into the closure. The copy does not change when a later assignment changes the outer variable. [n = 0] is an init-capture: the member starts at 0 and is not a reference to an outer object. A mutable lambda may assign to its own copies. Without mutable, the call operator is const and those assignments are ill-formed.",
      "The parameter list can be generic. A C++20 lambda may write an explicit template parameter list, as twice does, instead of only auto parameters. A lambda passed to std::sort is an ordinary callable: the algorithm does not know the closure's type name, because that name is unique and unnamed in source. The sample sorts ranks descending and prints them. Capturing by reference would alias an outer object, and that object must outlive every call. The sample uses copies and an init-capture so there is no outer reference to dangle.",
    ],
    points: [
      "The capture list decides what the closure stores.",
      "mutable allows the call operator to modify captured copies.",
      "Init-capture creates a member from an initializer.",
      "A lambda can take template parameters and be passed to an algorithm.",
    ],
    modern: "C++20 lets a lambda declare template parameters directly: []<typename T>(T value). It also allows a pack in the capture and, in later defect updates used by current compilers, more contexts where a closure can be default-constructed when it captures nothing. The explicit template parameter list is the feature the sample uses.",
    code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
  std::vector<int> ranks{10, 1, 13, 7, 4};
  int bias = 2;
  auto shift = [bias](int rank) { return rank + bias; };
  auto counter = [n = 0]() mutable {
    n += 1;
    return n;
  };
  auto twice = []<typename T>(T value) { return value + value; };
  bias = 50;
  std::cout << "shift: " << shift(5) << std::endl;
  std::cout << "count: " << counter() << std::endl;
  std::cout << "count: " << counter() << std::endl;
  std::cout << "twice: " << twice(9) << std::endl;
  std::sort(ranks.begin(), ranks.end(), [](int a, int b) { return a > b; });
  for (int rank : ranks) {
    std::cout << "rank: " << rank << std::endl;
  }
  std::cout << "outer bias: " << bias << std::endl;
  return 0;
}`,
    check: {
      q: "What does a capture written [bias] store?",
      choices: [
        "A reference that always sees later assignments to the outer bias.",
        "Nothing; the brackets are a comment.",
        "A copy of bias made when the lambda is created.",
        "A preprocessor macro named bias.",
      ],
      answer: 2,
      why: "A capture without an ampersand copies the value at the point the closure is created. Later changes to the outer variable do not change that copy.",
    },
  },
  cpp_nullptr: {
    lede: "nullptr is a prvalue of type std::nullptr_t. It converts to any pointer type and to a pointer-to-member, and it is not an integer.",
    paragraphs: [
      "The integer literal 0 is a null pointer constant, so it converts to a pointer, but its type is int. Overload resolution prefers select(int) when the argument is 0. nullptr has type std::nullptr_t and converts to an object pointer, not to int, so select(nullptr) binds to the pointer overload. NULL is an integer null pointer constant. Passing NULL to an overload set of int and void* is ambiguous with this library's NULL.",
      "A pointer comparison with nullptr tests whether the pointer is null. The sample sets an int* to nullptr, compares it, then points it at a local int and compares again. std::is_null_pointer_v<std::nullptr_t> is true, and the same trait is false for int*. nullptr is not a stand-in for the end of a standard container. Ranges and iterators use a sentinel, not a null pointer, to mark the end. Using nullptr as an empty std::string or as a missing int is a type error; std::optional and an empty string cover those cases.",
    ],
    points: [
      "nullptr has type std::nullptr_t, not int.",
      "0 prefers an int overload; nullptr prefers a pointer overload.",
      "NULL is an integer null pointer constant and overloads poorly against int.",
      "Compare a pointer with nullptr to test for null.",
    ],
    modern: "C++20 std::is_null_pointer_v remains the trait for std::nullptr_t. Ranges use sentinels rather than a null pointer to end a sequence, so nullptr is not the end iterator of std::string or std::vector.",
    code: `#include <iostream>
#include <type_traits>

static void select(int value) {
  std::cout << "overload: int " << value << std::endl;
}

static void select(void* ptr) {
  std::cout << "overload: void* " << (ptr == nullptr ? "null" : "set")
            << std::endl;
}

int main() {
  int local = 3;
  select(0);
  select(nullptr);
  select(&local);
  int* slot = nullptr;
  std::cout << "slot null: " << std::boolalpha << (slot == nullptr) << std::endl;
  slot = &local;
  std::cout << "slot null: " << (slot == nullptr) << std::endl;
  std::cout << "trait nullptr: "
            << std::is_null_pointer_v<std::nullptr_t> << std::endl;
  std::cout << "trait int*: " << std::is_null_pointer_v<int*> << std::endl;
  std::cout << "pointed: " << *slot << std::endl;
  return 0;
}`,
    check: {
      q: "Why does select(0) choose the int overload while select(nullptr) chooses the pointer overload?",
      choices: [
        "0 is an int, and nullptr has type std::nullptr_t.",
        "nullptr is a macro for the integer 0.",
        "The pointer overload is always preferred, including for 0.",
        "select cannot be overloaded on pointer types.",
      ],
      answer: 0,
      why: "0 has type int, so the int parameter is an exact match. nullptr is a std::nullptr_t prvalue and converts to void*, not to int.",
    },
  },
  cpp_unordered_multiset: {
    lede: "std::unordered_multiset stores keys in hash buckets and keeps duplicate keys as separate elements. count reports how many elements compare equal to a key.",
    paragraphs: [
      "The container is defined in <unordered_set> along with std::unordered_set. The multi form does not reject a second insert of an equivalent key. The sample inserts ace three times, king twice, and ten once. size is six because each insert adds an element. count(ace) is three. Iteration order is not sorted and is not insertion order; it depends on the hash and the bucket layout. The sample prints count and contains, which depend only on the keys.",
      "Lookup is average constant time when the hash spreads keys across buckets. The worst case is linear if every key lands in one bucket. Hash and equality must agree: two keys that compare equal must have the same hash. std::string already provides both. Do not rely on bucket_count, because the implementation chooses it. Erase of a key removes every equivalent element if you pass the key; erase of one iterator removes one element. The sample only inserts and queries.",
    ],
    points: [
      "Duplicate keys are separate elements, unlike std::unordered_set.",
      "count returns the number of elements equivalent to the key.",
      "Order of iteration is not part of the contract.",
      "Equal keys must share a hash value.",
    ],
    modern: "C++20 adds contains on the unordered associative containers. contains returns whether at least one element matches, which is different from count, which returns how many. Heterogeneous lookup still requires a hash and a key equality that both expose is_transparent.",
    code: `#include <iostream>
#include <iterator>
#include <string>
#include <unordered_set>

int main() {
  std::unordered_multiset<std::string> tags;
  tags.insert("ace");
  tags.insert("king");
  tags.insert("ace");
  tags.insert("ten");
  tags.insert("ace");
  tags.insert("king");
  std::cout << "size: " << tags.size() << std::endl;
  std::cout << "ace: " << tags.count("ace") << std::endl;
  std::cout << "king: " << tags.count("king") << std::endl;
  std::cout << "ten: " << tags.count("ten") << std::endl;
  std::cout << "contains ace: " << std::boolalpha << tags.contains("ace")
            << std::endl;
  std::cout << "contains joker: " << tags.contains("joker") << std::endl;
  auto range = tags.equal_range("ace");
  int copies = static_cast<int>(std::distance(range.first, range.second));
  std::cout << "ace range: " << copies << std::endl;
  for (auto it = range.first; it != range.second; ++it) {
    std::cout << "ace slot: " << *it << std::endl;
  }
  return 0;
}`,
    check: {
      q: "How does std::unordered_multiset treat a second insert of a key already present?",
      choices: [
        "It stores another element with that key.",
        "It rejects the insert and leaves the size unchanged.",
        "It sorts the container and drops the older key.",
        "It converts the container into std::vector.",
      ],
      answer: 0,
      why: "The multi container keeps duplicates. count then returns how many elements are equivalent to the key, not merely zero or one.",
    },
  },
  cpp_chain_of_responsibility_pattern: {
    lede: "Chain of Responsibility gives a request to the first handler, which handles it or forwards it to the next handler. The sender does not choose the concrete handler.",
    paragraphs: [
      "Each handler holds a pointer to the next handler, which may be null. handle asks the current handler whether it consumes the request. If it returns false and a successor exists, handle calls the successor. AuthHandler consumes a request that starts with auth. LimitHandler consumes a request that starts with limit. LogHandler consumes everything that reaches it, so the chain has a defined end instead of dropping a request on the floor. The sender calls only the first handler. It does not mention limit or log.",
      "Order is part of the behavior. Auth sits in front of limit, so a request that starts with auth never reaches the limit check. A request that starts with neither prefix falls through to the log handler. The handlers are stack objects in main, linked with set_next, and those pointers stay valid for the three calls. A handler that forwarded to itself would recurse without a bound; this chain is a line, and each request moves forward once.",
    ],
    points: [
      "A handler consumes the request or forwards it to its successor.",
      "The sender depends on the first handler, not on every concrete type.",
      "Handler order changes which object sees the request.",
      "A terminal handler can accept whatever the earlier handlers reject.",
    ],
    modern: "C++20 std::string::starts_with is the prefix test inside each handler. The chain itself is still a pointer to the next handler; ranges and views do not replace that successor link.",
    code: `#include <iostream>
#include <string>

class Handler {
 public:
  virtual ~Handler() = default;
  void set_next(Handler* next) { next_ = next; }
  void handle(const std::string& request) {
    if (!consume(request) && next_ != nullptr) {
      next_->handle(request);
    }
  }

 protected:
  virtual bool consume(const std::string& request) = 0;

 private:
  Handler* next_ = nullptr;
};

class AuthHandler : public Handler {
 protected:
  bool consume(const std::string& request) override {
    if (!request.starts_with("auth")) {
      return false;
    }
    std::cout << "auth handled: " << request << std::endl;
    return true;
  }
};

class LimitHandler : public Handler {
 protected:
  bool consume(const std::string& request) override {
    if (!request.starts_with("limit")) {
      return false;
    }
    std::cout << "limit handled: " << request << std::endl;
    return true;
  }
};

class LogHandler : public Handler {
 protected:
  bool consume(const std::string& request) override {
    std::cout << "log handled: " << request << std::endl;
    return true;
  }
};

int main() {
  AuthHandler auth;
  LimitHandler limit;
  LogHandler log;
  auth.set_next(&limit);
  limit.set_next(&log);
  auth.handle("auth token");
  auth.handle("limit 3");
  auth.handle("deal ace");
  std::cout << "chain: finished" << std::endl;
  return 0;
}`,
    check: {
      q: "What does a handler do when it does not consume the request?",
      choices: [
        "It forwards the request to its successor if it has one.",
        "It restarts the process with SIGKILL.",
        "It converts the request into a template argument.",
        "It always throws std::runtime_error.",
      ],
      answer: 0,
      why: "consume returns false when this handler declines the request. handle then calls the next handler.",
    },
  },
};
