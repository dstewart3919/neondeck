import type { LessonBody } from "./types";

export const part3: Record<string, LessonBody> = {
  cpp_return_arrays_from_functions: {
    lede:
      "A function can return array data by value when the type is std::array or std::vector. Returning a pointer to a local built-in array is undefined behavior.",
    paragraphs: [
      "A function return type cannot be a built-in array. The declaration is ill-formed, so older examples often change the return type to a pointer and aim that pointer at a local array. Storage for an automatic array is released when the function returns, and the caller then holds a dangling pointer. The pointer type also drops the bound, so the caller cannot ask the value how many elements are valid. Reading or writing through that pointer is not a style issue. It is undefined behavior.",
      "std::array is a class, so a function may return it by value. The returned object owns its elements, and the length is part of the type. Copy elision, or a move when elision does not apply, keeps that transfer cheap for modest sizes. When the length is chosen at run time, return std::vector instead. The vector owns its buffer and destroys it in its destructor. Either return value is a normal object. No raw pointer remains for a later delete.",
    ],
    points: [
      "Built-in array types are not valid function return types.",
      "A pointer to a local array dangles as soon as the function returns.",
      "std::array returns every element and keeps the compile-time length.",
      "std::vector returns a run-time count and owns the buffer.",
    ],
    modern:
      "Return std::array or std::vector by value and follow the Rule of Zero: those types already copy, move, and destroy their storage. Do not allocate with new[] and return a raw pointer for the caller to delete[].",
    code: `#include <array>
#include <iostream>
#include <vector>

std::array<int, 4> first_squares() {
    std::array<int, 4> values{};
    for (int i = 0; i < 4; ++i) {
        values[static_cast<std::size_t>(i)] = (i + 1) * (i + 1);
    }
    return values;
}

std::vector<int> repeat(int value, int count) {
    std::vector<int> values;
    values.reserve(static_cast<std::size_t>(count));
    for (int i = 0; i < count; ++i) {
        values.push_back(value);
    }
    return values;
}

int sum_array(const std::array<int, 4>& values) {
    int total = 0;
    for (int value : values) {
        total += value;
    }
    return total;
}

int main() {
    // Do not return a pointer to a local array: that address dangles.
    const std::array<int, 4> squares = first_squares();
    const std::vector<int> fives = repeat(5, 3);
    std::cout << "array size: " << squares.size() << std::endl;
    std::cout << "array first: " << squares[0] << std::endl;
    std::cout << "array last: " << squares[3] << std::endl;
    std::cout << "array sum: " << sum_array(squares) << std::endl;
    std::cout << "vector size: " << fives.size() << std::endl;
    std::cout << "vector first: " << fives.front() << std::endl;
    return 0;
}
`,
    check: {
      q: "Why is returning a pointer to a local array incorrect?",
      choices: [
        "The local array is destroyed at the return, so the pointer dangles.",
        "The compiler copies that array onto the heap before returning.",
        "C++ forbids every function from returning any pointer type.",
        "The array is automatically converted into a std::vector.",
      ],
      answer: 0,
      why: "Automatic storage ends when the function returns, so the pointer does not refer to a live array.",
    },
  },

  cpp_array_decay: {
    lede:
      "In most expressions, an array converts to a pointer to its first element. A parameter written as T[] is adjusted to T* and no longer carries the bound.",
    paragraphs: [
      "Array-to-pointer decay is a conversion, not a copy of the elements. It happens when an array is passed to a parameter of pointer type, and also when a parameter is declared with array syntax. The language rewrites int values[] to int* values. Inside that function, sizeof on the parameter yields the width of a pointer. Indexing still compiles, but the bound is only a convention between the caller and the callee. The type system no longer checks it.",
      "Decay is suppressed when the array is bound to a reference, when it is the operand of sizeof, and when it initializes a reference to an array. A parameter const int (&values)[4] therefore accepts only an array of four ints. std::array carries the same fixed bound and is easier to pass by const reference. C++20 std::span stores a pointer together with a run-time length, so a built-in array, a std::array, and a std::vector can share one function without dropping the size.",
    ],
    points: [
      "A parameter declared T[] is adjusted to T* before the function type is formed.",
      "sizeof on a decayed parameter measures the pointer, not the caller's array.",
      "A reference to an array keeps the bound in the parameter type.",
      "std::span pairs an address with a length so the bound travels with the data.",
    ],
    modern:
      "Take std::span<T> or const std::array<T, N>& instead of a decayed pointer plus a separate length. Both keep the bound with the data, and neither asks the callee to own a raw pointer.",
    code: `#include <array>
#include <cstddef>
#include <iostream>
#include <span>

int pointer_bytes(const int* first) {
    return static_cast<int>(sizeof(first));
}

int sum_span(std::span<const int> items) {
    int total = 0;
    for (int item : items) {
        total += item;
    }
    std::cout << "span size: " << items.size() << std::endl;
    return total;
}

int sum_fixed(const int (&items)[4]) {
    int total = 0;
    for (int item : items) {
        total += item;
    }
    std::cout << "fixed size: " << std::size(items) << std::endl;
    return total;
}

int main() {
    int raw[4] = {2, 4, 6, 8};
    std::array<int, 4> boxed{2, 4, 6, 8};
    std::cout << "array bytes: " << sizeof(raw) << std::endl;
    std::cout << "param bytes: " << pointer_bytes(raw) << std::endl;
    std::cout << "fixed sum: " << sum_fixed(raw) << std::endl;
    std::cout << "raw span sum: " << sum_span(raw) << std::endl;
    std::cout << "boxed span sum: " << sum_span(boxed) << std::endl;
    return 0;
}
`,
    check: {
      q: "What does a parameter declared as int values[] actually receive?",
      choices: [
        "A fresh copy of every element in the caller's array.",
        "A pointer to the first element, without the array length.",
        "A std::array of the same bound as the argument.",
        "A reference that still encodes the array bound.",
      ],
      answer: 1,
      why: "The parameter type is adjusted to int*, so only the address of the first element is passed.",
    },
  },

  cpp_data_structures: {
    lede:
      "A struct groups named members in one object. Members are public by default, and a C++20 aggregate can be initialized with designated initializers.",
    paragraphs: [
      "A structure is a class type. The keyword struct changes the default member access and the default base-class access to public. It does not mean the type is limited to plain data. Each object contains its own non-static data members, stored in declaration order, with padding inserted so later members meet their alignment. You name a member with the dot operator, or with the arrow operator when you hold a pointer to the object. Member functions, constructors, and nested types are all allowed.",
      "An aggregate has no user-declared constructors, no private or protected non-static data, no virtual functions, and no virtual bases. Brace initialization fills its public members from left to right. C++20 designated initializers name those members, and the names must follow declaration order. You cannot name a later member and then go back to an earlier one. If a field must obey an invariant, stop using an aggregate: add a constructor and keep the data private so callers cannot bypass the check.",
    ],
    points: [
      "struct defaults to public members and public inheritance.",
      "Non-static data members are stored per object, in declaration order.",
      "Aggregates accept brace initialization and C++20 designated initializers.",
      "A user-declared constructor means the type is no longer an aggregate.",
    ],
    modern:
      "Give members in-class initializers so a designated initializer that names only some fields still leaves the rest defined. If a member owns a resource, store a std::string, std::vector, or std::unique_ptr and follow the Rule of Zero.",
    code: `#include <iostream>
#include <string>

struct Point {
    int x = 0;
    int y = 0;

    int manhattan() const {
        const int ax = x < 0 ? -x : x;
        const int ay = y < 0 ? -y : y;
        return ax + ay;
    }
};

struct Label {
    std::string name = "unset";
    Point where{};
};

int main() {
    const Point origin{};
    const Point mark{.x = 3, .y = -4};
    const Label pin{.name = "dock", .where = mark};
    std::cout << "origin manhattan: " << origin.manhattan() << std::endl;
    std::cout << "mark x: " << mark.x << std::endl;
    std::cout << "mark y: " << mark.y << std::endl;
    std::cout << "mark manhattan: " << mark.manhattan() << std::endl;
    std::cout << "pin name: " << pin.name << std::endl;
    std::cout << "pin x: " << pin.where.x << std::endl;
    std::cout << "pin y: " << pin.where.y << std::endl;
    return 0;
}
`,
    check: {
      q: "Which statement about struct is accurate?",
      choices: [
        "A struct cannot contain member functions.",
        "struct members are private unless marked public.",
        "struct is a class type whose default access is public.",
        "Designated initializers may name fields in any order.",
      ],
      answer: 2,
      why: "struct and class name the same kind of type; struct only changes the default access to public.",
    },
  },

  cpp_unions: {
    lede:
      "A union stores its non-static data members in overlapping storage. Only one member is active, and reading another member is undefined behavior.",
    paragraphs: [
      "Every non-static data member of a union begins at the same address. The union is at least as large as its largest member, plus any padding required by alignment. Writing a member starts that member's lifetime and ends the lifetime of the member that was active before. The language does not store a tag for you. Treating the bytes of an int as a float through a union is a C habit that C++ leaves undefined, aside from narrow exceptions such as the common initial sequence of standard-layout structs.",
      "A correct hand-written union therefore needs a separate tag that you update on every write and test before every read. Missing that update is silent undefined behavior, not an exception. Unions still appear in layout-sensitive records and in the surface of some C APIs. They are a poor way to represent a value that is one of several types, because the tag and the active member can disagree. Application code that only needs a choice of types should not maintain that protocol by hand.",
    ],
    points: [
      "Union members share storage, so only one member is active at a time.",
      "The size of a union is driven by its largest member and by alignment.",
      "Reading a member that is not active is undefined behavior.",
      "A manual tag is required for a safe union, and it is easy to forget.",
    ],
    modern:
      "Use std::variant instead of a union when a value should hold one of several types. The variant stores the active index, rejects a mismatched std::get, and destroys the active alternative itself, which keeps the surrounding type on the Rule of Zero.",
    code: `#include <iostream>
#include <string>
#include <variant>

struct Slot {
    enum class Kind { Number, Flag };
    Kind kind;
    union {
        int number;
        bool flag;
    };

    explicit Slot(int value) : kind(Kind::Number), number(value) {}
    explicit Slot(bool value) : kind(Kind::Flag), flag(value) {}

    void print() const {
        if (kind == Kind::Number) {
            std::cout << "slot number: " << number << std::endl;
        } else {
            std::cout << "slot flag: " << flag << std::endl;
        }
    }
};

int main() {
    const Slot count(12);
    const Slot enabled(true);
    std::cout << "count is number: " << (count.kind == Slot::Kind::Number)
              << std::endl;
    count.print();
    enabled.print();

    std::variant<int, std::string> item = 12;
    std::cout << "variant index: " << item.index() << std::endl;
    std::cout << "variant int: " << std::get<int>(item) << std::endl;
    item = std::string("gate");
    std::cout << "variant index after: " << item.index() << std::endl;
    std::cout << "variant string: " << std::get<std::string>(item) << std::endl;
    return 0;
}
`,
    check: {
      q: "What happens if you read a union member that is not the active one?",
      choices: [
        "The compiler converts the stored value to the requested type.",
        "The program throws std::bad_variant_access.",
        "The read is defined to return zero.",
        "The behavior is undefined.",
      ],
      answer: 3,
      why: "A union does not track the active member, so reading any other member is undefined behavior.",
    },
  },

  cpp_pointers: {
    lede:
      "A pointer object stores an address. That address can name another live object, or it can be nullptr, which names no object.",
    paragraphs: [
      "Declaring a pointer creates an object whose value is an address, not a copy of the pointee. The address-of operator produces a pointer to an existing object. Assigning a new address to the pointer reseats it and does not move the object it used to name. nullptr is a pointer value that compares unequal to every object address. The width of a pointer is a property of the ABI. An int and a large structure can be addressed by pointers of equal size.",
      "Two pointers compare equal when they store the same address, even if you reached that address through different variables. A pointer to const may read the object and may not write through that pointer. That restriction applies to the access path, not to the object definition itself. Form a pointer only to an object that is still alive. This lesson uses automatic objects, so each address stays valid until the function returns, and nothing is allocated on the free store.",
    ],
    points: [
      "A pointer stores an address, separate from the object it addresses.",
      "The address-of operator forms a pointer; nullptr is the null pointer value.",
      "Pointer equality compares addresses, not the values stored at those addresses.",
      "A pointer to an automatic object is valid only for that object's lifetime.",
    ],
    modern:
      "Spell the null pointer as nullptr, not as an integer 0 or a null macro. If a pointer would own a heap object, store a std::unique_ptr instead. A raw pointer in modern C++ is a non-owning address, not a resource handle.",
    code: `#include <iostream>

bool same_object(const int* left, const int* right) {
    return left == right;
}

int read_at(const int* cursor) {
    return *cursor;
}

int main() {
    int score = 40;
    int bonus = 7;
    int* cursor = &score;
    const int* reader = &score;
    std::cout << "score: " << score << std::endl;
    std::cout << "via cursor: " << read_at(cursor) << std::endl;
    std::cout << "via reader: " << read_at(reader) << std::endl;
    std::cout << "same address: " << same_object(cursor, &score) << std::endl;
    std::cout << "reader matches: " << same_object(reader, cursor) << std::endl;
    cursor = &bonus;
    std::cout << "now bonus: " << same_object(cursor, &bonus) << std::endl;
    std::cout << "via cursor after reseat: " << read_at(cursor) << std::endl;
    std::cout << "score unchanged: " << score << std::endl;
    cursor = nullptr;
    std::cout << "cursor null: " << (cursor == nullptr) << std::endl;
    std::cout << "bonus still: " << bonus << std::endl;
    std::cout << "pointer width: " << sizeof(cursor) << std::endl;
    std::cout << "int width: " << sizeof(score) << std::endl;
    return 0;
}
`,
    check: {
      q: "What does a pointer variable store?",
      choices: [
        "The address of an object, or a null pointer value.",
        "A complete copy of the object it names.",
        "The number of bytes in the pointee.",
        "A reference that cannot be reseated.",
      ],
      answer: 0,
      why: "The pointer object itself holds an address; the pointee remains a separate object.",
    },
  },

  cpp_dereferencing: {
    lede:
      "The unary * operator yields the object a pointer addresses. The arrow operator is the same access written through a pointer to a class object.",
    paragraphs: [
      "If cursor holds the address of score, then *cursor is an lvalue referring to score. An assignment through that lvalue changes score, not the bits stored inside the pointer. You can also bind a reference to *cursor, and the reference names the same object for the rest of its lifetime. Parentheses matter when you mix dereference with other operators, because unary * has lower precedence than the dot operator. The portable way to name a member through a pointer is the arrow operator.",
      "Dereferencing is defined only when the pointer holds the address of a live object of a compatible type. Dereferencing nullptr, a dangling pointer, or a pointer past the last element is undefined behavior. A function that accepts a pointer it might not trust must test for nullptr before the dereference. Pointer arithmetic, when you use it at all, is defined inside an array plus the one-past-the-end position, and the one-past pointer itself must not be dereferenced. Prefer a reference parameter when null is not a meaningful input.",
    ],
    points: [
      "*pointer is an lvalue for the object the pointer addresses.",
      "pointer->member means (*pointer).member.",
      "Writing through *pointer modifies the pointee, not the stored address.",
      "Dereferencing a null or dangling pointer is undefined behavior.",
    ],
    modern:
      "Prefer a reference parameter when the callee always needs an object, and pass std::span when the callee needs a sequence. Reserve a nullable raw pointer for a genuinely optional non-owning address, and do not own memory with it.",
    code: `#include <iostream>

struct Node {
    int value = 0;
};

int read_or(const int* cursor, int fallback) {
    if (cursor == nullptr) {
        return fallback;
    }
    return *cursor;
}

void write_at(int* cursor, int next) {
    *cursor = next;
}

int main() {
    int cell = 8;
    int* cursor = &cell;
    int& alias = *cursor;
    alias = 12;
    std::cout << "cell: " << cell << std::endl;
    std::cout << "star: " << *cursor << std::endl;
    write_at(cursor, 15);
    std::cout << "after write: " << cell << std::endl;

    Node node{5};
    Node* handle = &node;
    std::cout << "arrow: " << handle->value << std::endl;
    std::cout << "star dot: " << (*handle).value << std::endl;
    std::cout << "missing: " << read_or(nullptr, -1) << std::endl;
    std::cout << "present: " << read_or(&cell, -1) << std::endl;
    return 0;
}
`,
    check: {
      q: "What does *cursor refer to when cursor holds &score?",
      choices: [
        "A temporary copy of the value stored in score.",
        "The pointer object cursor itself.",
        "The same object as score.",
        "The address of cursor, not the address of score.",
      ],
      answer: 2,
      why: "Unary * produces an lvalue that designates the object whose address is stored in the pointer.",
    },
  },

  cpp_modify_pointers: {
    lede:
      "You can reseat a pointer so it addresses a different object, and you can assign through it to modify the current pointee. const decides which of those operations is allowed.",
    paragraphs: [
      "A declaration int* cursor can do both kinds of change. The assignment cursor = &other stores a new address and leaves the previous pointee untouched. The assignment *cursor = 10 writes the object that the current address names and leaves the stored address unchanged. Mixing those two operations up is the usual pointer bug: reseating does not copy a value into the old object, and writing through the pointer does not update other pointers that happen to alias the same object.",
      "const placed beside the pointee type, as in const int*, forbids writing through that pointer but still allows reseating. const placed beside the pointer name, as in int* const, freezes the address and still allows writes through it. const int* const freezes both. A conversion may add const at either level, but it cannot strip const. Those qualifiers are part of the access path. They do not change the type of the object that was originally defined.",
    ],
    points: [
      "cursor = &other changes which object the pointer addresses.",
      "*cursor = value changes the object, not the stored address.",
      "const int* can be reseated and cannot write through the pointer.",
      "int* const cannot be reseated and can write through the pointer.",
    ],
    modern:
      "Encode non-ownership in the type: a raw pointer or a std::span does not delete, and a std::unique_ptr does. Use =delete on a class's copy operations when a copied raw pointer would make two objects believe they own the same allocation.",
    code: `#include <iostream>

void write_through(int* cursor, int next) {
    *cursor = next;
}

int main() {
    int left = 1;
    int right = 2;
    int* cursor = &left;
    write_through(cursor, 10);
    std::cout << "left after write: " << left << std::endl;
    std::cout << "cursor still on left: " << (cursor == &left) << std::endl;

    cursor = &right;
    write_through(cursor, 20);
    std::cout << "left stays: " << left << std::endl;
    std::cout << "right after reseat: " << right << std::endl;

    int* const fixed = &left;
    *fixed = 11;
    // fixed = &right; would not compile: the pointer itself is const.
    const int* readonly = &right;
    // *readonly = 0; would not compile: the pointee is const through this path.
    std::cout << "fixed value: " << *fixed << std::endl;
    std::cout << "readonly value: " << *readonly << std::endl;
    std::cout << "fixed on left: " << (fixed == &left) << std::endl;
    readonly = &left;
    std::cout << "readonly reseated: " << *readonly << std::endl;
    return 0;
}
`,
    check: {
      q: "Which declaration can write the pointee but cannot be reseated?",
      choices: [
        "const int* cursor",
        "int* const cursor",
        "const int* const cursor",
        "const int& cursor",
      ],
      answer: 1,
      why: "int* const is a const pointer to a mutable int, so the address is fixed and *cursor may be assigned.",
    },
  },

  cpp_smart_pointers: {
    lede:
      "std::unique_ptr owns an object exclusively. std::shared_ptr shares one object among several owners, and the last owner destroys it.",
    paragraphs: [
      "A smart pointer is a class object that owns another object and releases it in its destructor. std::unique_ptr has exactly one owner. Copying it is ill-formed. Moving it transfers ownership and leaves the source empty. The destructor, or an explicit reset, deletes the managed object. Allocate with std::make_unique so the allocation and the owning object are created together. A unique_ptr is the default choice for a heap object, a factory return, or a polymorphic value held through a base class.",
      "std::shared_ptr keeps a control block with a use count. Each copy increments that count, and each destructor or reset decrements it. The managed object is destroyed when the count reaches zero. Copying is shared ownership, not a casual alias, so it is the wrong tool when one owner is obvious. use_count is a diagnostic, not a lock. If two shared_ptr objects refer to each other, the count never reaches zero. std::weak_ptr observes a shared object without keeping it alive and breaks that cycle.",
      "Raw new and delete do not compose. An early return or an exception between them leaks, and a copied raw pointer deletes twice. Putting the allocation inside unique_ptr or shared_ptr makes release a destructor side effect, which is the Rule of Zero for the class that stores the smart pointer. Do not extract the raw address and delete it yourself. get returns a non-owning view. The smart pointer must remain the sole owner.",
    ],
    points: [
      "unique_ptr is move-only and deletes its object when the owner is destroyed.",
      "make_unique and make_shared construct the object and the owner together.",
      "shared_ptr destroys the object when the last owner releases it.",
      "weak_ptr observes a shared object without contributing to its use count.",
    ],
    modern:
      "Store heap objects in std::unique_ptr by default. Use std::shared_ptr only when ownership is genuinely shared, and std::weak_ptr to break cycles. A class that contains only smart pointers and other Rule-of-Zero members should not write its own copy, move, or destructor.",
    code: `#include <iostream>
#include <memory>
#include <string>

struct Reading {
    int value = 0;
    explicit Reading(int v) : value(v) {
        std::cout << "Reading ctor: " << value << std::endl;
    }
    ~Reading() { std::cout << "Reading dtor: " << value << std::endl; }
};

int main() {
    {
        std::unique_ptr<Reading> sole = std::make_unique<Reading>(11);
        std::cout << "unique value: " << sole->value << std::endl;
        std::unique_ptr<Reading> moved = std::move(sole);
        std::cout << "source empty: " << (sole == nullptr) << std::endl;
        std::cout << "moved value: " << moved->value << std::endl;
    }
    std::cout << "after unique block" << std::endl;

    std::shared_ptr<Reading> first = std::make_shared<Reading>(22);
    std::shared_ptr<Reading> second = first;
    std::cout << "shared count: " << first.use_count() << std::endl;
    second.reset();
    std::cout << "count after reset: " << first.use_count() << std::endl;
    first.reset();
    std::cout << "shared released" << std::endl;
    return 0;
}
`,
    check: {
      q: "When does a std::unique_ptr delete the object it owns?",
      choices: [
        "Only when the programmer calls delete on the result of get().",
        "When the unique_ptr is destroyed or reset, unless ownership was moved away.",
        "Whenever any copy of that unique_ptr goes out of scope.",
        "At the end of the program, regardless of the unique_ptr's lifetime.",
      ],
      answer: 1,
      why: "unique_ptr is the sole owner, so its destructor or reset deletes the object if it still owns one.",
    },
  },

  cpp_object_oriented: {
    lede:
      "C++ supports classes, access control, inheritance, and virtual functions. Those tools are optional: a value type and a free function are ordinary C++.",
    paragraphs: [
      "Object-oriented programming organizes a program around objects that expose operations and hide representation. In C++ the mechanisms are concrete. A class bundles data and functions. Access specifiers decide who may name the data. Public inheritance lets a derived type be used where a base is expected. A virtual function selects an implementation at run time from the dynamic type. None of those features is implied merely by writing a program in C++. You opt into each one.",
      "Not every type should be a polymorphic base. A small value, such as a point or a measured reading, is often a regular type with public or narrowly encapsulated data and no virtual functions. Free functions that use the public interface keep the class smaller and participate in overload resolution. Inheritance models is-a. Composition models has-a. Reaching for a base class when the relationship is has-a produces fragile hierarchies. Start with values and functions, and add virtual functions when behavior must vary through a stable base interface.",
    ],
    points: [
      "C++ object orientation is opt-in: classes, access, inheritance, and virtual calls.",
      "A class with no virtual functions is a normal value or implementation type.",
      "Public inheritance is an is-a relationship, not a way to reuse a few helpers.",
      "Free functions on the public interface are idiomatic, not a failure to encapsulate.",
    ],
    modern:
      "Prefer the Rule of Zero for value types, enum class for a closed set of alternatives, and override on every function that is meant to override. Use a virtual destructor only on a type that is actually used polymorphically.",
    code: `#include <iostream>

class Reading {
    int raw_ = 0;

public:
    explicit Reading(int raw) : raw_(raw) {}
    int raw() const { return raw_; }
};

bool above(const Reading& reading, int limit) {
    return reading.raw() > limit;
}

int main() {
    const Reading cooler(18);
    const Reading boiler(90);
    std::cout << "cooler raw: " << cooler.raw() << std::endl;
    std::cout << "boiler raw: " << boiler.raw() << std::endl;
    std::cout << "cooler above 20: " << above(cooler, 20) << std::endl;
    std::cout << "boiler above 20: " << above(boiler, 20) << std::endl;
    std::cout << "same limit check: " << above(boiler, 90) << std::endl;
    std::cout << "cooler not above 90: " << above(cooler, 90) << std::endl;
    return 0;
}
`,
    check: {
      q: "Which relationship is public inheritance meant to express?",
      choices: [
        "The derived type has a base object it can swap out at run time.",
        "The derived type is a specialization that may be used as the base.",
        "Every free function must be moved into the class as a member.",
        "The base type always owns the derived object on the heap.",
      ],
      answer: 1,
      why: "Public inheritance is the is-a relationship: a derived object can be used through the base interface.",
    },
  },

  cpp_classes_objects: {
    lede:
      "A class defines the members and operations of a type. An object is a region of storage whose type is that class, with its own copies of the non-static data.",
    paragraphs: [
      "A class definition introduces the member names, their types, and the functions that may operate on them. It does not by itself allocate an object. An object is created by a definition, a new-expression, or as a subobject of another object. Two objects of the same class do not share non-static data members. Changing one object's member leaves the other object alone. The class type describes the layout and the operations; each object has its own lifetime and its own state.",
      "Members can be given in-class initializers. Those initializers are used when a constructor does not mention the member in its initializer list. A constructor is the normal way to establish an invariant at the start of the lifetime. After construction, callers use the public member functions rather than reaching into the representation. The object in this lesson is automatic: it is constructed when control reaches its definition and destroyed at the end of the block, with no separate allocation.",
    ],
    points: [
      "The class is the type; an object is an instance with its own lifetime.",
      "Non-static data members are per object, not per class.",
      "In-class initializers supply values a constructor does not override.",
      "Automatic objects are destroyed at the end of their scope.",
    ],
    modern:
      "Initialize members in the class when a value is independent of constructor arguments, and write =default when the generated special members are already correct. Do not add a destructor unless the class manages a resource the members do not already manage.",
    code: `#include <iostream>

class Counter {
    int value_ = 0;

public:
    explicit Counter(int start) : value_(start) {}

    void add(int step) { value_ += step; }

    int value() const { return value_; }
};

int main() {
    Counter primary(2);
    Counter secondary(10);
    primary.add(5);
    secondary.add(1);
    std::cout << "primary: " << primary.value() << std::endl;
    std::cout << "secondary: " << secondary.value() << std::endl;
    primary.add(3);
    std::cout << "primary after second add: " << primary.value() << std::endl;
    std::cout << "secondary unchanged: " << secondary.value() << std::endl;
    return 0;
}
`,
    check: {
      q: "Two objects of class Counter are created. What do they share?",
      choices: [
        "One value_ member stored once for the whole class.",
        "Nothing among their non-static data members; each object has its own.",
        "The constructor arguments of whichever object was created first.",
        "A single lifetime that ends only when both names go out of scope.",
      ],
      answer: 1,
      why: "Non-static data members are stored in each object, so assigning one Counter cannot change the other.",
    },
  },

  cpp_class_member_functions: {
    lede:
      "A member function is invoked on an object and can use that object's members. A const member function may read the object and may not modify its non-static data.",
    paragraphs: [
      "A member function can be defined inside the class or later, qualified with the class name. The out-of-line form still sees private members because it is part of the class, not a free function. A const member function has a const this pointer, so it may read members and call other const members, and it may not assign to non-mutable data members. A const object, or a const reference, can call only const members. That rule is how you separate queries from operations that change state.",
      "Overload resolution considers the const qualifier. A class may have both a const and a non-const overload of the same name, and a const object selects the const one. Member functions defined inside the class are implicitly inline. Defining them out of line in a single source file avoids repeating a long body in every caller's view of the header, and it is the usual place for a function that needs extra includes.",
    ],
    points: [
      "A member function defined outside the class is still a member and can see private names.",
      "const after the parameter list makes this a pointer to const.",
      "A const object can call only const member functions.",
      "Functions defined inside the class body are implicitly inline.",
    ],
    modern:
      "Mark query functions const. When a member function overrides a virtual function, write override so a mismatched signature is ill-formed instead of a new function that never runs.",
    code: `#include <iostream>

class Rect {
    int width_;
    int height_;

public:
    Rect(int width, int height) : width_(width), height_(height) {}

    int area() const;
    int perimeter() const;
    void scale(int factor);
    int width() const { return width_; }
    int height() const { return height_; }
};

int Rect::area() const { return width_ * height_; }

int Rect::perimeter() const { return 2 * (width_ + height_); }

void Rect::scale(int factor) {
    width_ *= factor;
    height_ *= factor;
}

int main() {
    Rect box(3, 4);
    const Rect fixed(2, 5);
    std::cout << "box area: " << box.area() << std::endl;
    std::cout << "box perimeter: " << box.perimeter() << std::endl;
    box.scale(2);
    std::cout << "scaled width: " << box.width() << std::endl;
    std::cout << "scaled height: " << box.height() << std::endl;
    std::cout << "scaled area: " << box.area() << std::endl;
    std::cout << "fixed area: " << fixed.area() << std::endl;
    std::cout << "fixed perimeter: " << fixed.perimeter() << std::endl;
    return 0;
}
`,
    check: {
      q: "Which call is valid on a const Rect?",
      choices: [
        "A non-const member function that assigns to width_.",
        "A const member function such as area().",
        "The constructor, called again to change the existing object.",
        "delete, because const objects are always allocated with new.",
      ],
      answer: 1,
      why: "A const object may call only const member functions, which do not modify non-static data.",
    },
  },

  cpp_class_access_modifiers: {
    lede:
      "public, protected, and private control which code may name a member. class defaults to private, and struct defaults to public.",
    paragraphs: [
      "Every member has an access level: private, protected, or public. class members are private by default. struct members are public by default. A public member can be named by any code that can name the object. A private member can be named only by members and friends of that class. A protected member adds derived classes to that list. Access is enforced on names, at compile time. It is not a run-time lock, and it does not hide the bytes from a debugger.",
      "Protected is not a third kind of public. Any further derived class can see a protected member, so changing it later breaks those classes, not only the immediate child. Prefer private data and a protected or public function when derived classes need a controlled operation. Public data members are part of the ABI and the invariant: any caller can write them. That is acceptable for an aggregate that has no invariant, and it is a bug for a type that claims to maintain one.",
    ],
    points: [
      "class members are private by default; struct members are public by default.",
      "Private names are visible to members and friends of that class only.",
      "Protected names are also visible to members of derived classes.",
      "Access control is a compile-time check on names, not a run-time barrier.",
    ],
    modern:
      "Keep data members private and give them in-class initializers. Expose operations, not representation. =delete any public operation that would let a caller break the invariant the private data exists to protect.",
    code: `#include <iostream>

class Base {
private:
    int secret_ = 1;

protected:
    int gate_ = 2;

public:
    int open_ = 3;

    int secret() const { return secret_; }
};

class Child : public Base {
public:
    int through_gate() const { return gate_ + open_; }
};

int main() {
    Child child;
    std::cout << "secret via function: " << child.secret() << std::endl;
    std::cout << "open: " << child.open_ << std::endl;
    std::cout << "through gate: " << child.through_gate() << std::endl;
    child.open_ = 8;
    std::cout << "open after write: " << child.open_ << std::endl;
    std::cout << "gate path after: " << child.through_gate() << std::endl;
    std::cout << "secret unchanged: " << child.secret() << std::endl;
    return 0;
}
`,
    check: {
      q: "Who may name a private data member?",
      choices: [
        "Any function that has a pointer to the object.",
        "Only members and friends of that class.",
        "Members of the class and of every derived class.",
        "Only code in the same translation unit.",
      ],
      answer: 1,
      why: "Private access is limited to members and friends; derived classes do not gain it.",
    },
  },

  cpp_static_members: {
    lede:
      "A static member belongs to the class rather than to each object. There is one static data member in the program, and a static member function has no this pointer.",
    paragraphs: [
      "A static member belongs to the class, not to any one object. There is a single static data member for the whole program, and a static member function has no this parameter. You can name either one with the class and the scope-resolution operator, even when no object exists. You can also name them through an object, but the object is used only as a way to find the class. It is not passed into a static function. Static members are still subject to access specifiers.",
      "Use a static data member for state that truly describes the class, such as how many objects have been constructed, not as a place to hide globals that belong in a function. A static member function is appropriate when the operation needs access to private static data or private constructors but does not need an instance. Static member functions cannot be const and cannot be virtual, because both of those qualifiers describe the object the call is made on.",
    ],
    points: [
      "A static data member is stored once for the class, not once per object.",
      "A static member function has no this pointer.",
      "Both can be named as Class::member even when no object exists.",
      "static does not change access: the member can still be private.",
    ],
    modern:
      "Define a static data member as inline static inside the class so a header-only type does not need an out-of-line definition. Keep instance data non-static, and follow the Rule of Zero for the objects themselves.",
    code: `#include <iostream>

class Tally {
    int id_ = 0;

public:
    inline static int made = 0;

    Tally() : id_(++made) {}

    int id() const { return id_; }

    static int made_count() { return made; }
};

int main() {
    std::cout << "before: " << Tally::made_count() << std::endl;
    Tally first;
    Tally second;
    Tally third;
    std::cout << "first id: " << first.id() << std::endl;
    std::cout << "second id: " << second.id() << std::endl;
    std::cout << "third id: " << third.id() << std::endl;
    std::cout << "via class: " << Tally::made_count() << std::endl;
    std::cout << "via object: " << second.made_count() << std::endl;
    std::cout << "via first object: " << first.made << std::endl;
    std::cout << "via third object: " << third.made << std::endl;
    return 0;
}
`,
    check: {
      q: "How many copies of a static data member exist?",
      choices: [
        "One per object.",
        "One per call to a member function.",
        "One for the class in the whole program.",
        "One per translation unit that includes the header, with separate values.",
      ],
      answer: 2,
      why: "A static data member has one definition and one value shared by every object of the class.",
    },
  },

  cpp_static_data_members: {
    lede:
      "A static data member is one variable with static storage duration, shared by every object of the class. Changing it through any object changes the value the others see.",
    paragraphs: [
      "A static data member is stored once, with static storage duration. It is constructed before its first use according to the initialization rules for static storage, and it is destroyed during program termination. Every object sees the same variable. Writing it through one object is immediately visible through every other object and through the class name. That is useful for a counter or a shared budget. It is harmful when the value is really the state of one instance, because the instances then interfere with each other.",
      "Historically a non-const static data member was declared inside the class and defined in one source file. Forgetting the definition produces an undefined-reference error at link time if the member is odr-used. C++17 allows inline static data members, defined and initialized at the declaration inside the class. That is the form to use in new code, including a header-only class. An inline static constexpr member can also appear in a constant expression when its initializer is a constant expression.",
    ],
    points: [
      "All objects share one static data member.",
      "It has static storage duration, not the lifetime of any single object.",
      "An out-of-line definition was required for a non-inline static data member.",
      "inline static defines and initializes the member inside the class.",
    ],
    modern:
      "Write inline static at the member declaration, and prefer an in-class initializer. If the shared state is an owned resource, store a Rule-of-Zero type such as std::string or std::vector rather than a raw pointer the class would have to delete.",
    code: `#include <iostream>

class Wallet {
    int taken_ = 0;

public:
    inline static int reserve = 100;

    bool draw(int amount) {
        if (amount <= 0 || amount > reserve) {
            return false;
        }
        reserve -= amount;
        taken_ += amount;
        return true;
    }

    int taken() const { return taken_; }

    static int remaining() { return reserve; }
};

int main() {
    Wallet left;
    Wallet right;
    std::cout << "start reserve: " << Wallet::remaining() << std::endl;
    std::cout << "left draw: " << left.draw(30) << std::endl;
    std::cout << "right sees: " << right.remaining() << std::endl;
    std::cout << "right draw: " << right.draw(80) << std::endl;
    std::cout << "right draw fits: " << right.draw(50) << std::endl;
    std::cout << "left taken: " << left.taken() << std::endl;
    std::cout << "right taken: " << right.taken() << std::endl;
    std::cout << "reserve left: " << Wallet::reserve << std::endl;
    return 0;
}
`,
    check: {
      q: "After one Wallet draws from a static reserve, what do the other Wallet objects observe?",
      choices: [
        "Their own private copy of the original reserve.",
        "The updated reserve, because there is only one static member.",
        "Zero, because a draw resets every object.",
        "An unspecified value until main restarts.",
      ],
      answer: 1,
      why: "A static data member is a single variable, so a write through any object is visible to all of them.",
    },
  },

  cpp_static_member_function: {
    lede:
      "A static member function has class scope and class access, but no object and no this pointer. Non-static members are reachable only through an object passed in as a parameter.",
    paragraphs: [
      "A static member function is a function with class scope and class access, but it is not called on an object. There is no this pointer inside it. Naming a non-static member without an object is ill-formed, because the compiler would not know which object you meant. Pass the objects you need as ordinary parameters. The function may still touch private static data and private members of objects that were handed to it, which is the reason to make it a member rather than a free function.",
      "Call it as Class::function or, less clearly, as object.function. Both compile to the same call. A static member function cannot be marked const, volatile, or virtual, and it cannot use override. It can be a factory that returns an object by value, because constructing a new object does not require an existing this. Prefer the class name at the call so readers do not think an object is required.",
    ],
    points: [
      "A static member function has no this pointer.",
      "Unqualified use of a non-static member inside it is ill-formed.",
      "It may access private members of objects passed as parameters.",
      "It cannot be virtual, const, or marked override.",
    ],
    modern:
      "Use a static member function as a named constructor when the parameters need private access, and return the object by value so the caller follows the Rule of Zero. Do not return a raw owning pointer.",
    code: `#include <iostream>

class Box {
    int width_;

public:
    explicit Box(int width) : width_(width) {}

    int width() const { return width_; }

    static int wider(const Box& left, const Box& right) {
        // No this pointer: width_ alone would not compile here.
        if (left.width_ > right.width_) {
            return left.width_;
        }
        return right.width_;
    }

    static const char* kind() { return "box"; }
};

int main() {
    const Box narrow(3);
    const Box wide(9);
    std::cout << "kind: " << Box::kind() << std::endl;
    std::cout << "narrow: " << narrow.width() << std::endl;
    std::cout << "wide: " << wide.width() << std::endl;
    std::cout << "wider: " << Box::wider(narrow, wide) << std::endl;
    std::cout << "via object: " << narrow.wider(wide, narrow) << std::endl;
    std::cout << "same result: "
              << (Box::wider(narrow, wide) == wide.width()) << std::endl;
    return 0;
}
`,
    check: {
      q: "Why can a static member function not use a non-static data member unqualified?",
      choices: [
        "Static functions are compiled before any class is defined.",
        "There is no this pointer identifying an object.",
        "Static functions are only allowed to return void.",
        "Non-static members are always public and need no function.",
      ],
      answer: 1,
      why: "Without an object, a non-static member has no storage to refer to, and there is no this to supply one.",
    },
  },

  cpp_inline_functions: {
    lede:
      "inline lets a function definition appear in more than one translation unit under the one-definition rule. It does not force the compiler to inline the call.",
    paragraphs: [
      "The inline specifier on a function means the definition may appear in more than one translation unit, and those definitions must be identical. The linker keeps a single copy. That is an ODR permission, not a command to inline the call. The compiler may inline a function that is not marked inline, and it may emit an out-of-line copy of a function that is. You mark a function inline when its body lives in a header that several source files include.",
      "A member function defined inside the class definition is implicitly inline. So is a function template and a constexpr function. A free function defined in a header needs the keyword, or a similar ODR exception, or it must be moved into one source file. Inline does not change name lookup, access, or whether the function is a candidate for overload resolution. Macros that fake functions ignore scope and types, so they are the wrong substitute.",
    ],
    points: [
      "inline permits identical definitions in multiple translation units.",
      "The compiler may ignore inline when deciding whether to inline a call.",
      "A member function defined inside the class is implicitly inline.",
      "A non-inline free function defined in a header violates the ODR when included twice.",
    ],
    modern:
      "Prefer a constexpr function when the result can be a constant expression, and an ordinary inline function when it cannot. Do not use a macro. In-class member functions are already inline, so an extra inline keyword there adds nothing.",
    code: `#include <iostream>

inline int clamp(int value, int low, int high) {
    if (value < low) {
        return low;
    }
    if (value > high) {
        return high;
    }
    return value;
}

inline int midpoint(int low, int high) { return low + (high - low) / 2; }

class Sample {
    int raw_;

public:
    explicit Sample(int raw) : raw_(raw) {}

    int doubled() const { return raw_ * 2; }

    int clamped(int low, int high) const { return clamp(raw_, low, high); }
};

int main() {
    const Sample sample(15);
    std::cout << "clamp low: " << clamp(2, 5, 9) << std::endl;
    std::cout << "clamp mid: " << clamp(7, 5, 9) << std::endl;
    std::cout << "clamp high: " << clamp(12, 5, 9) << std::endl;
    std::cout << "midpoint: " << midpoint(5, 9) << std::endl;
    std::cout << "doubled: " << sample.doubled() << std::endl;
    std::cout << "sample clamped: " << sample.clamped(0, 10) << std::endl;
    return 0;
}
`,
    check: {
      q: "What does the inline specifier guarantee?",
      choices: [
        "The compiler will replace every call with the function body.",
        "Identical definitions may appear in several translation units.",
        "The function becomes a macro and ignores types.",
        "The function can be defined only inside a class.",
      ],
      answer: 1,
      why: "inline is an ODR provision for identical definitions; actual inlining remains a compiler choice.",
    },
  },

  cpp_this_pointer: {
    lede:
      "Inside a non-static member function, this points at the object used for the call. In a const member function its type is pointer to const.",
    paragraphs: [
      "Inside a non-static member function, this is a prvalue pointer to the object the function was called on. Its type is Class* in an ordinary member function and const Class* in a const member function. You rarely write this explicitly, because an unqualified use of a member is already rewritten as an access through this. You do write it when a parameter hides a member name, when you need the object's address, or when you return *this so the caller can chain calls.",
      "this is not available in a static member function, and it is not a member you can assign. The pointer value is fixed for the duration of the call. Storing this in a longer-lived pointer is safe only while the object is alive. A pointer saved from this dangles after the object is destroyed, just as any other address of that object would.",
    ],
    points: [
      "this points to the object a non-static member function was called on.",
      "The type of this is const Class* inside a const member function.",
      "Returning *this from a function that returns Class& supports chaining.",
      "A copy of this must not outlive the object.",
    ],
    modern:
      "Return Class& from mutating chainable operations and const Class& from const ones, and do not store this inside a raw owning pointer. If the object is heap-allocated, a std::unique_ptr outside the object owns it; this never does.",
    code: `#include <iostream>

class Counter {
    int value_ = 0;

public:
    Counter& add(int step) {
        this->value_ += step;
        return *this;
    }

    Counter& set(int value) {
        this->value_ = value;
        return *this;
    }

    bool same(const Counter& other) const { return this == &other; }

    int value() const { return this->value_; }
};

int main() {
    Counter primary;
    Counter other;
    primary.set(1).add(4).add(2);
    std::cout << "primary: " << primary.value() << std::endl;
    std::cout << "other: " << other.value() << std::endl;
    std::cout << "primary is self: " << primary.same(primary) << std::endl;
    std::cout << "primary is other: " << primary.same(other) << std::endl;
    const Counter& alias = primary;
    std::cout << "alias value: " << alias.value() << std::endl;
    std::cout << "alias is primary: " << primary.same(alias) << std::endl;
    return 0;
}
`,
    check: {
      q: "What does a member function return when it returns *this and its return type is Counter&?",
      choices: [
        "A copy of the object.",
        "A reference to the object the function was called on.",
        "A pointer to the member function itself.",
        "A new Counter allocated with new.",
      ],
      answer: 1,
      why: "*this is the current object, and a reference return aliases that same object so calls can be chained.",
    },
  },

  cpp_friend_functions: {
    lede:
      "A friend function is not a member, but it may name the class's private and protected members. Friendship is neither inherited nor transitive.",
    paragraphs: [
      "A friend function is not a member, but the class has granted it access to private and protected members. The friend declaration appears inside the class. The function itself is an ordinary function, usually found by argument-dependent lookup when it is defined in the class, or by an ordinary declaration when it is defined outside. Friendship is a precise hole in access control. It exists so operators and a few tightly coupled helpers can keep data private without turning every helper into a member.",
      "Friendship is not inherited, not transitive, and not mutual. A friend of a base is not a friend of the derived class. A friend of a friend has no access. If class A names class B as a friend, B can see A's private members, and A still cannot see B's. Member functions of another class can be friends individually. Prefer the smallest friend you can: one function, not an entire class, and only when the public interface cannot express the operation cleanly.",
    ],
    points: [
      "A friend is not a member, yet it may access private and protected names.",
      "Friendship is granted by the class that owns the private members.",
      "Friendship is not inherited, not mutual, and not transitive.",
      "A function defined inside the class as a friend is found by ADL.",
    ],
    modern:
      "Prefer a hidden friend, defined inside the class, for operators that need private access. Do not friend an entire class just to expose data. If no private access is required, write an ordinary non-member function and keep the special members =default.",
    code: `#include <iostream>

class Vault {
    int code_;

public:
    explicit Vault(int code) : code_(code) {}

    friend int reveal(const Vault& vault) { return vault.code_; }

    friend bool same_code(const Vault& left, const Vault& right) {
        return left.code_ == right.code_;
    }
};

int main() {
    const Vault left(404);
    const Vault right(404);
    const Vault other(500);
    std::cout << "left code: " << reveal(left) << std::endl;
    std::cout << "right code: " << reveal(right) << std::endl;
    std::cout << "left matches right: " << same_code(left, right) << std::endl;
    std::cout << "left matches other: " << same_code(left, other) << std::endl;
    std::cout << "other code: " << reveal(other) << std::endl;
    return 0;
}
`,
    check: {
      q: "Which statement about friendship is correct?",
      choices: [
        "A friend function is a member function with a different calling syntax.",
        "Derived classes inherit friendship granted to a friend of the base.",
        "A friend may access private members but is not itself a member.",
        "Friendship is transitive: a friend of a friend gains the same access.",
      ],
      answer: 2,
      why: "The friend declaration grants access to a non-member function; it does not make that function a member.",
    },
  },

  cpp_pointer_to_class: {
    lede:
      "A pointer to a class object holds that object's address and is used with the arrow operator. A pointer to member names a member without naming an object yet.",
    paragraphs: [
      "A pointer to a class object stores the address of that object. You form it with the address-of operator, and you use it with the arrow operator. handle->set(6) means (*handle).set(6). The parentheses are required in the second form because the dot binds tighter than unary star. A pointer to a base may address a derived object. The static type of the pointer decides which members you may name, and, for a virtual function, the dynamic type decides which override runs.",
      "A pointer to member is a different type. A pointer-to-member function holds the identity of a member function, not the address of an object. You apply it to an object with .* or to a pointer to an object with ->*. The call must be parenthesized, as in (desk.*getter)(). Pointers to members let generic code name a member before it has an object. They are not a substitute for unique_ptr, and they do not extend the object's lifetime.",
    ],
    points: [
      "object->member is equivalent to (*object).member.",
      "A pointer to a base can address a derived object.",
      "A pointer to member identifies a member, not an instance.",
      "The .* and ->* operators apply a pointer to member to a specific object.",
    ],
    modern:
      "Keep ordinary object pointers non-owning, or store the object in std::unique_ptr and use -> on that. Mark overriding functions override. Do not new an object and leave the raw pointer as the only owner.",
    code: `#include <iostream>

class Lamp {
    int brightness_ = 0;

public:
    void set(int level) { brightness_ = level; }

    int get() const { return brightness_; }
};

int main() {
    Lamp desk;
    Lamp* handle = &desk;
    handle->set(6);
    Lamp& alias = *handle;
    std::cout << "arrow: " << handle->get() << std::endl;
    std::cout << "alias: " << alias.get() << std::endl;
    std::cout << "same object: " << (handle == &desk) << std::endl;

    void (Lamp::*setter)(int) = &Lamp::set;
    int (Lamp::*getter)() const = &Lamp::get;
    (desk.*setter)(8);
    std::cout << "after member pointer: " << (desk.*getter)() << std::endl;
    (handle->*setter)(3);
    std::cout << "after arrow member: " << (handle->*getter)() << std::endl;
    std::cout << "direct: " << desk.get() << std::endl;
    return 0;
}
`,
    check: {
      q: "What does handle->get() mean?",
      choices: [
        "(*handle).get()",
        "handle.get(), with handle treated as an object.",
        "A pointer to the get member, with no call.",
        "(*get).handle()",
      ],
      answer: 0,
      why: "The arrow operator dereferences the pointer and then names the member.",
    },
  },

  cpp_constructor_destructor: {
    lede:
      "A constructor runs at the start of an object's lifetime, and the destructor runs at the end. For automatic objects you do not call either one yourself.",
    paragraphs: [
      "A constructor runs when an object's lifetime begins and is responsible for establishing its invariant. A destructor runs when the lifetime ends and is responsible for releasing anything the constructor, or later operations, acquired. You do not call them by hand for an ordinary automatic object. The language calls the constructor at the definition and the destructor when the scope ends, in reverse order of construction for the objects in that scope. If a constructor throws, the object's lifetime never starts, and its destructor is not called.",
      "The names are tied to the class. The constructor uses the class name, and the destructor is that name with a tilde. A class may have many constructors and only one destructor. The destructor takes no parameters and has no return type. If the members themselves release what they own, the destructor body can be empty, and the best declaration is often to write neither constructor nor destructor. Side effects in a destructor run when the object leaves scope, including by falling off the end of a block.",
    ],
    points: [
      "Construction starts the lifetime; destruction ends it.",
      "Automatic objects are destroyed in reverse order of construction.",
      "A class has one destructor and may have many constructors.",
      "If a constructor throws, the destructor for that object does not run.",
    ],
    modern:
      "Follow the Rule of Zero: if every member is a std::string, std::vector, std::unique_ptr, or another type that already cleans up, write no destructor and =default any constructor you still need to declare. A user-declared destructor suppresses implicit moves.",
    code: `#include <iostream>

class Trace {
    int id_;

public:
    explicit Trace(int id) : id_(id) {
        std::cout << "ctor: " << id_ << std::endl;
    }

    ~Trace() { std::cout << "dtor: " << id_ << std::endl; }

    Trace(const Trace&) = delete;
    Trace& operator=(const Trace&) = delete;
    Trace(Trace&&) = delete;
    Trace& operator=(Trace&&) = delete;

    int id() const { return id_; }
};

int main() {
    Trace first(1);
    std::cout << "outer id: " << first.id() << std::endl;
    {
        Trace second(2);
        std::cout << "inner id: " << second.id() << std::endl;
    }
    std::cout << "after inner block" << std::endl;
    std::cout << "outer still: " << first.id() << std::endl;
    return 0;
}
`,
    check: {
      q: "When is the destructor of an automatic object called?",
      choices: [
        "Only if the programmer writes an explicit destructor call.",
        "When the object's scope ends, after later automatic objects in that scope.",
        "At the next call to a member function.",
        "When the constructor finishes, before main uses the object.",
      ],
      answer: 1,
      why: "The language destroys automatic objects at the end of their scope, in reverse order of construction.",
    },
  },

  cpp_default_constructors: {
    lede:
      "A default constructor can be called with no arguments. If you declare any constructor yourself, the compiler no longer declares a default constructor for you.",
    paragraphs: [
      "A default constructor is a constructor that can be invoked with no arguments. It is what default-initialization and, when no initializer is given, many forms of value-initialization call. If you declare no constructors, the compiler declares a default constructor for you. That implicit constructor default-initializes bases and members, which uses an in-class initializer when one exists. The moment you declare any other constructor, the implicit default constructor is not declared. Objects that used to be constructible with no arguments then fail to compile until you restore a default constructor.",
      "Write =default when you want the generated behavior and you also need another constructor. An explicitly defaulted default constructor on its first declaration can still be trivial if the members allow it. Write =delete when a zero-argument constructor would produce an object that cannot satisfy the invariant. A constructor with default arguments for every parameter is also a default constructor, and declaring both that and a separate zero-argument constructor makes a no-argument call ambiguous.",
    ],
    points: [
      "A default constructor is callable with no arguments.",
      "Declaring any constructor suppresses the implicit default constructor.",
      "=default asks for the generated default constructor after you declare another.",
      "A constructor whose every parameter has a default is also a default constructor.",
    ],
    modern:
      "Restore the default constructor with =default when a parameterized constructor made it disappear, and keep member defaults as in-class initializers. =delete the default constructor when an empty object cannot meet the invariant.",
    code: `#include <iostream>

class Timer {
    int seconds_ = 15;

public:
    Timer() = default;
    explicit Timer(int seconds) : seconds_(seconds) {}

    void add(int extra) { seconds_ += extra; }

    int seconds() const { return seconds_; }
};

void report(const char* label, const Timer& timer) {
    std::cout << label << timer.seconds() << std::endl;
}

int main() {
    Timer standard;
    Timer value{};
    Timer custom(40);
    custom.add(5);
    report("standard: ", standard);
    report("value: ", value);
    report("custom: ", custom);
    std::cout << "standard unchanged: " << standard.seconds() << std::endl;
    return 0;
}
`,
    check: {
      q: "You declare Timer(int). What happens to the implicit default constructor?",
      choices: [
        "It remains, and Timer() still compiles.",
        "It is not declared unless you restore it with =default.",
        "It becomes private automatically.",
        "It is replaced by a constructor that zero-initializes nothing and never runs.",
      ],
      answer: 1,
      why: "A user-declared constructor suppresses the implicit default constructor; =default declares it again.",
    },
  },

  cpp_parameterized_constructors: {
    lede:
      "A parameterized constructor takes arguments and uses them to initialize the object. Put that initialization in the member-initializer list, and mark single-argument constructors explicit unless a conversion is intended.",
    paragraphs: [
      "A parameterized constructor takes one or more arguments and uses them to initialize the object. It is an ordinary overload. The compiler selects it by the same overload-resolution rules it uses for functions. Prefer a member-initializer list to assignment in the constructor body. The list initializes bases and members before the body runs. Assignment in the body first default-initializes the member, then replaces the value, which is impossible for a const member or a reference and wasteful for a type with a meaningful default constructor, such as std::string.",
      "Mark a single-argument constructor explicit unless you specifically want an implicit conversion from that argument type. Without explicit, copy-initialization from a bare value can call the constructor, and so can a function parameter passed by value. Those conversions are easy to trigger by accident and hard to see at the call. explicit still allows direct initialization. A constructor that only stores its arguments should do that work in the initializer list, not by assigning members that were already constructed.",
    ],
    points: [
      "Parameterized constructors are overloads selected by the argument types.",
      "Members should be initialized in the member-initializer list.",
      "Assignment in the body is not initialization.",
      "explicit blocks unintended implicit conversions from a single argument.",
    ],
    modern:
      "Initialize every member in the member-initializer list or with an in-class initializer, and mark converting constructors explicit. =delete a constructor that would accept a type you do not want converted, such as bool to int.",
    code: `#include <iostream>

class Range {
    int low_;
    int high_;

public:
    explicit Range(int a, int b)
        : low_(a < b ? a : b), high_(a < b ? b : a) {}

    int low() const { return low_; }
    int high() const { return high_; }
    int span() const { return high_ - low_; }
};

int main() {
    const Range door(8, 3);
    const Range point(5, 5);
    const Range wide(1, 9);
    std::cout << "door low: " << door.low() << std::endl;
    std::cout << "door high: " << door.high() << std::endl;
    std::cout << "door span: " << door.span() << std::endl;
    std::cout << "point span: " << point.span() << std::endl;
    std::cout << "wide span: " << wide.span() << std::endl;
    std::cout << "wide low: " << wide.low() << std::endl;
    return 0;
}
`,
    check: {
      q: "Why prefer a member-initializer list over assignment in the constructor body?",
      choices: [
        "The body runs before members exist, so assignment is earlier.",
        "The list initializes members directly; body assignment happens after they already exist.",
        "Assignment in the body is the only way to initialize a const member.",
        "The list changes declaration order of the members.",
      ],
      answer: 1,
      why: "Members are initialized before the body, so the list is initialization and a body assignment is a later write.",
    },
  },

  cpp_copy_constructor: {
    lede:
      "A copy constructor creates an object from another object of the same type. The parameter is a reference, almost always const, because a by-value parameter would require a copy of its own.",
    paragraphs: [
      "A copy constructor creates an object as a copy of another object of the same type. The canonical parameter is a const reference to that type. A by-value parameter would itself require a copy, so the language uses a reference. The copy constructor runs for copy-initialization from an lvalue and when an exception is caught by value. Returning a local variable prefers a move if a move constructor exists, so returning a temporary is a poor test for whether the copy constructor ran.",
      "If you declare a copy constructor, declare the rest of the special members too. That is the Rule of Five. A user-declared copy constructor suppresses the implicit move constructor and move assignment operator. The implicit copy assignment operator is also deprecated once you have declared a copy constructor. The generated member-wise copy is correct for a class whose members already copy properly, which is why the Rule of Zero says to write none of the five.",
    ],
    points: [
      "The usual copy constructor signature takes const Class&.",
      "A by-value parameter cannot be the copy constructor's parameter.",
      "Declaring a copy constructor suppresses implicit moves.",
      "Rule of Zero: write no special members when members already manage themselves.",
    ],
    modern:
      "Prefer the Rule of Zero. If the class owns a resource, store it in std::unique_ptr so the copy is deleted automatically, or follow the Rule of Five and =default or =delete each of the five special members yourself.",
    code: `#include <iostream>
#include <utility>

class Score {
    int points_;

public:
    Score() : points_(0) {}
    explicit Score(int points) : points_(points) {}

    Score(const Score& other) : points_(other.points_) {
        std::cout << "copy ctor: " << points_ << std::endl;
    }

    Score& operator=(const Score& other) {
        points_ = other.points_;
        std::cout << "copy assign: " << points_ << std::endl;
        return *this;
    }

    Score(Score&& other) noexcept : points_(other.points_) {
        other.points_ = 0;
        std::cout << "move ctor: " << points_ << std::endl;
    }

    Score& operator=(Score&& other) noexcept {
        points_ = other.points_;
        other.points_ = 0;
        std::cout << "move assign: " << points_ << std::endl;
        return *this;
    }

    ~Score() = default;

    int points() const { return points_; }
};

int main() {
    Score original(9);
    Score twin(original);
    Score assigned(0);
    assigned = twin;
    Score moved(std::move(twin));
    std::cout << "original: " << original.points() << std::endl;
    std::cout << "assigned: " << assigned.points() << std::endl;
    std::cout << "moved: " << moved.points() << std::endl;
    std::cout << "twin after move: " << twin.points() << std::endl;
    return 0;
}
`,
    check: {
      q: "Why is the copy constructor's parameter a reference?",
      choices: [
        "A reference is faster only for empty classes, and the value form is equivalent.",
        "Passing by value would need a copy to initialize the parameter, which is circular.",
        "A reference parameter makes the constructor a move constructor.",
        "The language rejects every constructor that takes a class type.",
      ],
      answer: 1,
      why: "The parameter must refer to the source object; a by-value parameter would require the copy constructor to initialize itself.",
    },
  },

  cpp_constructor_overloading: {
    lede:
      "A class may declare several constructors. Overload resolution picks one by the arguments at the call, using the same ranking it uses for ordinary functions.",
    paragraphs: [
      "Constructors are overloaded like other functions. The compiler ranks the viable constructors by conversion sequences and picks the best match. A default constructor, a single-argument constructor, and a multi-argument constructor can coexist if their parameter lists differ. Default arguments count as part of that comparison: a constructor with two parameters that both have defaults is viable for zero, one, or two arguments, and it can become ambiguous with a separate constructor that takes a subset of those arguments.",
      "explicit removes a constructor from implicit conversion sequences. It remains viable for direct initialization. =delete removes a constructor from the overload set in a stronger way: if that deleted constructor is the best match, the program is ill-formed rather than falling through to a worse conversion. That is how you reject a bool argument that would otherwise convert to int and call a gray-scale constructor by accident. Delegating constructors are how overloads share one initialization path.",
    ],
    points: [
      "Constructors overload on parameter lists, not on return type.",
      "The best viable conversion sequence wins, and a tie is ill-formed.",
      "Default arguments can make one constructor compete with another.",
      "=delete rejects an argument that would otherwise convert and match.",
    ],
    modern:
      "Mark single-argument constructors explicit, and =delete overloads that should not participate, especially bool when an int constructor would otherwise accept it. Delegate to one initializing constructor instead of duplicating member initialization.",
    code: `#include <iostream>

class Color {
    int red_;
    int green_;
    int blue_;
    const char* tag_;

public:
    Color() : red_(0), green_(0), blue_(0), tag_("default") {}
    explicit Color(int gray) : red_(gray), green_(gray), blue_(gray), tag_("gray") {}
    Color(int red, int green, int blue)
        : red_(red), green_(green), blue_(blue), tag_("rgb") {}
    Color(bool) = delete;

    int red() const { return red_; }
    int green() const { return green_; }
    int blue() const { return blue_; }
    const char* tag() const { return tag_; }
};

int main() {
    const Color none;
    const Color gray(4);
    const Color ink(1, 2, 3);
    std::cout << "none tag: " << none.tag() << std::endl;
    std::cout << "none red: " << none.red() << std::endl;
    std::cout << "gray tag: " << gray.tag() << std::endl;
    std::cout << "gray red: " << gray.red() << std::endl;
    std::cout << "ink tag: " << ink.tag() << std::endl;
    std::cout << "ink green: " << ink.green() << std::endl;
    std::cout << "ink blue: " << ink.blue() << std::endl;
    return 0;
}
`,
    check: {
      q: "What does =delete on a constructor do to overload resolution?",
      choices: [
        "It is ignored, and the next viable constructor is used.",
        "If the deleted constructor is the best match, the program is ill-formed.",
        "It turns the constructor into the default constructor.",
        "It allows the constructor only from derived classes.",
      ],
      answer: 1,
      why: "A deleted function stays in the overload set, so a call that selects it is an error instead of a quieter conversion.",
    },
  },

  cpp_constructor_default_arguments: {
    lede:
      "Constructor parameters may have default arguments. A constructor that can be called with no arguments because of those defaults is a default constructor.",
    paragraphs: [
      "A constructor parameter may have a default argument, using the same rules as a function parameter. Calls that omit the argument use the default. Defaults are filled in from right to left, so a parameter may have a default only if every parameter to its right has one too. A constructor for which every parameter has a default can be called with no arguments, and it is therefore a default constructor. Do not also declare a zero-parameter constructor. A no-argument call would be ambiguous.",
      "Default arguments are not part of the function type, but they are part of overload resolution at the call. They are bound at the point of declaration, not at the point of the call's body, and a later declaration may add defaults for parameters that do not yet have them. Defaults should be cheap and unsurprising. If two call patterns do genuinely different work, write two constructors and delegate, rather than one constructor whose defaults hide a mode switch.",
    ],
    points: [
      "Omitted trailing arguments are filled from the declared defaults.",
      "A default is allowed only when every parameter to its right has one.",
      "All-default parameters make the constructor a default constructor.",
      "A second zero-argument constructor would make a no-argument call ambiguous.",
    ],
    modern:
      "Prefer in-class member initializers for values every constructor shares, and use default arguments only at the call boundary. If the defaults grow a second meaning, replace them with delegating constructors rather than a longer parameter list.",
    code: `#include <iostream>

class Window {
    int width_;
    int height_;

public:
    // A separate Window() would be ambiguous with these defaults.
    explicit Window(int width = 80, int height = 24)
        : width_(width), height_(height) {}

    int width() const { return width_; }
    int height() const { return height_; }
    int area() const { return width_ * height_; }
};

int main() {
    const Window standard;
    const Window wide(100);
    const Window frame(100, 40);
    std::cout << "standard width: " << standard.width() << std::endl;
    std::cout << "standard height: " << standard.height() << std::endl;
    std::cout << "standard area: " << standard.area() << std::endl;
    std::cout << "wide width: " << wide.width() << std::endl;
    std::cout << "wide height: " << wide.height() << std::endl;
    std::cout << "frame width: " << frame.width() << std::endl;
    std::cout << "frame height: " << frame.height() << std::endl;
    std::cout << "frame area: " << frame.area() << std::endl;
    return 0;
}
`,
    check: {
      q: "Why is Window(int width = 80, int height = 24) a default constructor?",
      choices: [
        "Every constructor is a default constructor.",
        "It can be called with no arguments, so it counts as one.",
        "Default arguments make the constructor constexpr automatically.",
        "The first parameter is int, and int is a default type.",
      ],
      answer: 1,
      why: "A constructor is a default constructor when a call with an empty argument list is valid.",
    },
  },

  cpp_delegating_constructors: {
    lede:
      "A delegating constructor calls another constructor of the same class in its initializer list. The target constructor, including its body, finishes before the delegating body runs.",
    paragraphs: [
      "A delegating constructor names another constructor of the same class in its initializer list and does not initialize members itself. The target constructor runs to completion, including its body, before the delegating constructor's body runs. Members are initialized exactly once, by the target. This is the tool for overloaded constructors that share one real initialization path. The old workaround, a private init function called from every constructor body, assigns to members that were already constructed and is easy to forget on a new overload.",
      "A delegating constructor's initializer list contains only the target call. Adding a member initializer beside it is ill-formed. The target may itself delegate, but a cycle is ill-formed. If the target throws, the delegating body does not run, and because the object's lifetime has not started, the destructor is not called. Choose one constructor as the one that actually initializes members, usually the most general one, and make the others forward to it with literal defaults or computed arguments. That keeps the invariant in one place.",
    ],
    points: [
      "Only another constructor of the same class may appear in a delegating initializer.",
      "The target constructor's body runs before the delegating constructor's body.",
      "Members are initialized once, by the ultimate non-delegating constructor.",
      "A cycle of delegating constructors is ill-formed.",
    ],
    modern:
      "Delegate to one constructor that uses a real member-initializer list, and =default the default constructor only when in-class initializers already express the empty state. Do not assign members again in the delegating body.",
    code: `#include <iostream>

class Window {
    int width_;
    int height_;

public:
    Window(int width, int height) : width_(width), height_(height) {
        std::cout << "target width: " << width_ << std::endl;
        std::cout << "target height: " << height_ << std::endl;
    }

    Window() : Window(80, 24) {}
    explicit Window(int width) : Window(width, 24) {}

    int area() const { return width_ * height_; }
};

int main() {
    const Window standard;
    const Window wide(100);
    const Window frame(100, 40);
    std::cout << "standard area: " << standard.area() << std::endl;
    std::cout << "wide area: " << wide.area() << std::endl;
    std::cout << "frame area: " << frame.area() << std::endl;
    return 0;
}
`,
    check: {
      q: "When does the body of a delegating constructor run?",
      choices: [
        "Before the target constructor initializes any member.",
        "After the target constructor, including the target body, has finished.",
        "Instead of the target constructor, which is only a cast.",
        "Twice: once before the target and once after.",
      ],
      answer: 1,
      why: "The target constructor runs to completion first, and only then does the delegating constructor's body execute.",
    },
  },

  cpp_constructor_initialization_list: {
    lede:
      "The member-initializer list initializes bases and members before the constructor body runs. Initialization follows declaration order, not the order of names in the list.",
    paragraphs: [
      "Bases and non-static data members are initialized before the constructor body executes. The member-initializer list is where you supply those initializers. Names are initialized in declaration order, not in the order written in the list. Trusting list order can read an uninitialized member. After the list finishes, the body may assign, but assignment is not initialization. For a const member, a reference member, or a base with no default constructor, the list is the only option.",
      "In-class initializers are the fallback. If the member-initializer list omits a member, and the member has an in-class initializer, that initializer is used. If it omits a member and there is no in-class initializer, the member is default-initialized, which is an error for a type with no default constructor and leaves a built-in with an indeterminate value when the object is default-initialized. Mention every member that needs a constructor argument. Leave the stable defaults in the class so each constructor does not repeat them.",
    ],
    points: [
      "Initialization happens before the constructor body, in declaration order.",
      "const members and reference members must be initialized in the list.",
      "An omitted member uses its in-class initializer when it has one.",
      "Body assignment cannot replace initialization of a const or reference member.",
    ],
    modern:
      "Put stable defaults in in-class initializers and use the member-initializer list for constructor arguments, bases, const members, and references. Do not assign those members in the body, and do not manage them with a raw pointer the destructor would have to delete.",
    code: `#include <iostream>

class Pin {
    const int id_;
    int& cell_;
    int note_ = 1;

public:
    Pin(int id, int& cell) : id_(id), cell_(cell) {
        // id_ = id; would not compile: the const member is already initialized.
        std::cout << "body id: " << id_ << std::endl;
        std::cout << "body note: " << note_ << std::endl;
    }

    int id() const { return id_; }
    int cell() const { return cell_; }
    int note() const { return note_; }
    void bump() { cell_ += 1; }
};

int main() {
    int slot = 4;
    Pin pin(7, slot);
    std::cout << "id: " << pin.id() << std::endl;
    std::cout << "cell before: " << pin.cell() << std::endl;
    pin.bump();
    std::cout << "cell after: " << pin.cell() << std::endl;
    std::cout << "slot after: " << slot << std::endl;
    std::cout << "note: " << pin.note() << std::endl;
    return 0;
}
`,
    check: {
      q: "A class declares member a before member b, but the initializer list names b first. Which is initialized first?",
      choices: [
        "b, because the list is executed from left to right.",
        "a, because members initialize in declaration order.",
        "Neither, until the constructor body assigns them.",
        "Whichever member is public.",
      ],
      answer: 1,
      why: "Declaration order controls initialization; the order of names in the member-initializer list does not.",
    },
  },

  cpp_dynamic_initialization_using_constructors: {
    lede:
      "A constructor can take values computed at run time, so the object's initial state need not be a compile-time constant. Namespace-scope objects of that kind are dynamically initialized, and their order across translation units is unspecified.",
    paragraphs: [
      "Constructor arguments can be values computed at run time. The object's initial state is then fixed when the constructor runs, not baked into the binary as a constant. That is what older texts call dynamic initialization of an object: the initializer is not a constant expression. A local object is initialized when control reaches its definition, so the expressions in the initializer have already been evaluated. Use that when the starting state depends on input, on a calculation, or on another object that did not exist at compile time.",
      "Namespace-scope objects are different. If their initializer is a constant expression and the constructor is constexpr, they can be constant-initialized, which happens before dynamic initialization. Otherwise they are dynamically initialized before main, and the order across translation units is unspecified. That unspecified order is the static initialization order fiasco: one global's constructor reads another global that has not been constructed. Prefer a function-local static when you need a single lazily constructed object, because it is initialized on the first call, in a sequenced way.",
    ],
    points: [
      "A constructor argument may be any run-time expression of the right type.",
      "Local objects are initialized when control reaches their definition.",
      "Non-constant namespace-scope objects are dynamically initialized.",
      "Dynamic initialization order across translation units is unspecified.",
    ],
    modern:
      "Make constructors constexpr when they can be constant expressions, so static-duration objects can be constant-initialized. For process-wide objects that cannot, use a function-local static rather than a raw new, and keep the type on the Rule of Zero.",
    code: `#include <iostream>

class Sample {
    int value_;

public:
    explicit Sample(int value) : value_(value) {
        std::cout << "dynamic ctor: " << value_ << std::endl;
    }

    int value() const { return value_; }
};

int seed() { return 4; }

Sample global_sample(seed() * 5);

Sample make_local(int n) { return Sample(n * n + 1); }

int main() {
    const int n = seed() + 1;
    Sample local(n * 3);
    Sample built = make_local(n);
    std::cout << "global: " << global_sample.value() << std::endl;
    std::cout << "local: " << local.value() << std::endl;
    std::cout << "built: " << built.value() << std::endl;
    std::cout << "seed: " << seed() << std::endl;
    return 0;
}
`,
    check: {
      q: "What is the risk of dynamically initialized namespace-scope objects in different translation units?",
      choices: [
        "Their constructors are not allowed to run before main.",
        "The order of those dynamic initializations is unspecified.",
        "The linker always initializes them in alphabetical order.",
        "They are constant-initialized even when the constructor is not constexpr.",
      ],
      answer: 1,
      why: "Across translation units, dynamic initialization order is unspecified, so one global can observe another before it is constructed.",
    },
  },

  cpp_destructors: {
    lede:
      "A destructor runs at the end of an object's lifetime. Members are destroyed after the destructor body, in reverse order of their construction.",
    paragraphs: [
      "The destructor runs when an object's lifetime ends: at the close of a scope for an automatic object, at delete for an object created by new, and at program termination for an object with static storage duration. Members are destroyed after the destructor body, in reverse order of construction. Bases are destroyed after members. A member's destructor therefore runs even when the enclosing destructor body is empty. That is why a class of Rule-of-Zero members often needs no destructor of its own.",
      "A destructor is implicitly noexcept. If it exits by an exception during stack unwinding, the program calls terminate. Do not throw from a destructor. Do not call a destructor by hand on an ordinary object; the language will call it again at the end of the lifetime, and a second call is undefined. A user-declared destructor suppresses implicit move operations. If you declare one, define or delete the copy and move operations as well, or you will silently fall back to copies.",
    ],
    points: [
      "The destructor body runs, then members are destroyed in reverse order.",
      "Bases are destroyed after the derived class's members.",
      "Destructors are implicitly noexcept and should not throw.",
      "A user-declared destructor suppresses implicit move operations.",
    ],
    modern:
      "Follow the Rule of Zero and omit the destructor when members such as std::vector or std::unique_ptr already release their resources. If you declare a destructor, =default or =delete the copy and move operations so the class follows the Rule of Five.",
    code: `#include <iostream>

class Part {
    const char* name_;

public:
    explicit Part(const char* name) : name_(name) {
        std::cout << "part ctor: " << name_ << std::endl;
    }

    ~Part() { std::cout << "part dtor: " << name_ << std::endl; }

    Part(const Part&) = delete;
    Part& operator=(const Part&) = delete;
    Part(Part&&) = delete;
    Part& operator=(Part&&) = delete;

    const char* name() const { return name_; }
};

class Machine {
    Part left_;
    Part right_;

public:
    Machine() : left_("left"), right_("right") {
        std::cout << "machine ctor" << std::endl;
    }

    ~Machine() { std::cout << "machine dtor" << std::endl; }

    Machine(const Machine&) = delete;
    Machine& operator=(const Machine&) = delete;
    Machine(Machine&&) = delete;
    Machine& operator=(Machine&&) = delete;

    const char* left() const { return left_.name(); }
};

int main() {
    std::cout << "before machine" << std::endl;
    {
        Machine machine;
        std::cout << "left name: " << machine.left() << std::endl;
        std::cout << "machine live" << std::endl;
    }
    std::cout << "after machine" << std::endl;
    return 0;
}
`,
    check: {
      q: "After a class destructor body finishes, when are its members destroyed?",
      choices: [
        "Before the destructor body, so the body cannot use them.",
        "After the body, in reverse order of member construction.",
        "Only if the destructor calls delete this.",
        "Never, unless each member has a virtual destructor.",
      ],
      answer: 1,
      why: "The destructor body runs first, then non-static members are destroyed in reverse construction order, then bases.",
    },
  },

  cpp_virtual_destructor: {
    lede:
      "If an object may be destroyed through a pointer to a base, that base destructor must be virtual. Otherwise the derived destructor does not run and the delete-expression is undefined.",
    paragraphs: [
      "Delete through a pointer to base is defined only when the base destructor is virtual, or when the static and dynamic types match. If the destructor is not virtual, the derived destructor does not run. Members of the derived object are not destroyed, and the behavior of the delete-expression is undefined. The virtual destructor is what makes the delete select the most derived destructor, which then destroys members and bases in the normal order. A type used polymorphically needs a virtual destructor even if the body is empty.",
      "The usual declaration is a public virtual destructor defaulted in the base. Derived destructors are then virtual as well, and you may mark them override. Do not give a virtual destructor to a class that is not a polymorphic base. The virtual function adds a vpointer and changes layout for no benefit. unique_ptr of Base uses a deleter that deletes through Base*, so the base destructor must be virtual or the delete is undefined.",
    ],
    points: [
      "Deleting a derived object through a non-virtual base destructor is undefined.",
      "A virtual destructor makes delete call the most derived destructor.",
      "Derived destructors become virtual when the base destructor is virtual.",
      "A non-polymorphic class should not pay for a virtual destructor.",
    ],
    modern:
      "Write virtual ~Base() = default on a polymorphic base, mark the derived destructor override, and own the object with std::unique_ptr<Base>. Do not call raw delete, and do not add a virtual destructor to a Rule-of-Zero value type.",
    code: `#include <iostream>
#include <memory>
#include <string>
#include <utility>

class Report {
    std::string name_;

public:
    explicit Report(std::string name) : name_(std::move(name)) {
        std::cout << "report ctor: " << name_ << std::endl;
    }

    ~Report() { std::cout << "report dtor: " << name_ << std::endl; }

    const std::string& name() const { return name_; }
};

class Base {
public:
    virtual ~Base() { std::cout << "base dtor" << std::endl; }
    virtual int id() const { return 1; }
};

class Derived : public Base {
    Report report_;

public:
    explicit Derived(std::string name) : report_(std::move(name)) {}

    ~Derived() override { std::cout << "derived dtor" << std::endl; }

    int id() const override { return 2; }
    const std::string& name() const { return report_.name(); }
};

int main() {
    std::unique_ptr<Base> item = std::make_unique<Derived>("job");
    std::cout << "id: " << item->id() << std::endl;
    std::cout << "name: " << static_cast<Derived*>(item.get())->name()
              << std::endl;
    item.reset();
    std::cout << "reset done" << std::endl;
    return 0;
}
`,
    check: {
      q: "Why must a polymorphic base declare a virtual destructor?",
      choices: [
        "So delete through a base pointer runs the derived destructor.",
        "So the base can be copied without slicing.",
        "So every member function of the base becomes virtual.",
        "So the class can be constructed with no arguments.",
      ],
      answer: 0,
      why: "A virtual destructor is what makes a delete-expression through the base invoke the most derived destructor.",
    },
  },

  cpp_inheritance: {
    lede:
      "Public inheritance lets a derived object stand in for its base. The derived constructor initializes the base subobject, and virtual calls through a base reference use the derived override.",
    paragraphs: [
      "A derived class inherits the base class's members and can add members of its own. Public inheritance means a derived object can be used where a base is expected: a base reference or pointer may bind to the derived object. The derived constructor initializes the base by naming it in the member-initializer list. If it does not, the base is default-initialized. Protected members are visible to the derived class. Private members of the base are not.",
      "Copying a derived object into a base object slices it. Only the base subobject is copied, derived members are dropped, and virtual calls on the copy use the base function. Pass polymorphic objects by reference or pointer. Protected and private inheritance do not model is-a for callers outside the hierarchy. Prefer composition when the new type has an instance of another type rather than being that type.",
    ],
    points: [
      "Public inheritance is an is-a relationship for callers.",
      "The derived constructor initializes the base in the member-initializer list.",
      "A base reference can bind to a derived object without copying it.",
      "Copying a derived object into a base value slices off derived members.",
    ],
    modern:
      "Mark overrides with override, give the base a virtual destructor if deletion is polymorphic, and pass base references or std::unique_ptr<Base> so the object is not sliced. Prefer composition and the Rule of Zero when there is no is-a relationship.",
    code: `#include <iostream>

class Sensor {
    int raw_;

public:
    explicit Sensor(int raw) : raw_(raw) {}
    virtual ~Sensor() = default;
    Sensor(const Sensor&) = default;
    Sensor& operator=(const Sensor&) = default;

    virtual int reading() const { return raw_; }
};

class Scaled : public Sensor {
    int factor_;

public:
    Scaled(int raw, int factor) : Sensor(raw), factor_(factor) {}

    int reading() const override { return Sensor::reading() * factor_; }
};

int main() {
    Scaled probe(6, 4);
    Sensor& view = probe;
    Sensor sliced = probe;
    std::cout << "direct: " << probe.reading() << std::endl;
    std::cout << "via base: " << view.reading() << std::endl;
    std::cout << "sliced: " << sliced.reading() << std::endl;
    std::cout << "factor visible only on derived: " << (probe.reading() / 6)
              << std::endl;
    return 0;
}
`,
    check: {
      q: "What is object slicing?",
      choices: [
        "Destroying a derived object through a virtual destructor.",
        "Copying a derived object into a base object, dropping derived members.",
        "Binding a base reference to a derived object.",
        "Calling a virtual function through a base pointer.",
      ],
      answer: 1,
      why: "The base copy constructor copies only the base subobject, so the derived parts are not present in the copy.",
    },
  },

  cpp_multiple_inheritance: {
    lede:
      "A class may inherit from several bases and contains a subobject of each. If those bases share a common ancestor, virtual inheritance keeps a single copy of that ancestor.",
    paragraphs: [
      "A class may derive from more than one base. The derived object contains a subobject of each base, and the derived constructor initializes each base in the order the bases are listed, not the order of the initializer list. Name lookup considers every base. If two bases declare the same name, an unqualified use is ambiguous and you must qualify which base you mean. Multiple inheritance fits two unrelated interfaces. It is a poor fit for two concrete classes that both carry data.",
      "The diamond problem appears when two bases themselves derive from a common type. Without virtual inheritance the derived object contains two copies of that common base, and a conversion to the common base is ambiguous. Virtual inheritance makes the shared base a single subobject, initialized by the most derived class rather than by the intermediate classes. That fixes the duplication and adds complexity to construction. Use it when a diamond is real, typically a polymorphic interface inherited through several paths.",
    ],
    points: [
      "A multiply derived object contains one subobject per direct base.",
      "Direct bases are initialized in the order they appear in the base-specifier list.",
      "The same name in two bases makes an unqualified lookup ambiguous.",
      "Virtual inheritance collapses a diamond to one shared base subobject.",
    ],
    modern:
      "Use multiple inheritance mainly for pure abstract interfaces, mark overrides with override, and use virtual inheritance if a diamond would otherwise duplicate a base. If the relationship is has-a, store a member and stay on the Rule of Zero.",
    code: `#include <iostream>

class Root {
public:
    int id = 1;
    virtual ~Root() = default;
};

class Left : virtual public Root {
public:
    int left_tag = 2;
    void log() const { std::cout << "left id: " << id << std::endl; }
};

class Right : virtual public Root {
public:
    int right_tag = 3;
    void log() const { std::cout << "right id: " << id << std::endl; }
};

class Combo : public Left, public Right {
public:
    Combo() { id = 9; }

    int total() const { return id + left_tag + right_tag; }
};

int main() {
    Combo item;
    item.Left::log();
    item.Right::log();
    const Left& as_left = item;
    const Right& as_right = item;
    const Root& from_left = as_left;
    const Root& from_right = as_right;
    std::cout << "one root: " << (&from_left == &from_right) << std::endl;
    std::cout << "total: " << item.total() << std::endl;
    std::cout << "left tag: " << item.left_tag << std::endl;
    std::cout << "right tag: " << item.right_tag << std::endl;
    return 0;
}
`,
    check: {
      q: "What does virtual inheritance change in a diamond?",
      choices: [
        "It makes every member function virtual.",
        "It keeps a single shared subobject of the common base.",
        "It deletes the intermediate bases at compile time.",
        "It makes unqualified lookup prefer the leftmost base silently.",
      ],
      answer: 1,
      why: "Virtual bases are shared, so the most derived object contains one subobject of the common ancestor, not two.",
    },
  },

  cpp_multilevel_inheritance: {
    lede:
      "Multilevel inheritance is a chain of bases. Constructors run from the most base class toward the most derived class, and destructors run in reverse.",
    paragraphs: [
      "Multilevel inheritance is a chain: a class derives from a type that itself derives from another. The most derived object contains every base subobject in the chain. Constructors run from the most base class toward the most derived class. Destructors run in reverse, derived first. A derived class can use public and protected members of every ancestor, and it cannot use their private members. An override in the middle of the chain is the function a further derived class inherits, unless that further class overrides it again.",
      "Each constructor is responsible for its immediate base. The most derived constructor does not initialize the grandbase directly unless that base is virtual. Arguments for the top of the chain are passed to the immediate base constructor, which passes what it needs upward. Forgetting a level leaves that level default-initialized, which fails if it has no default constructor. Keep chains short. A deep hierarchy is hard to construct in the right order and easy to slice.",
    ],
    points: [
      "The most derived object contains every ancestor subobject.",
      "Constructors run base-to-derived; destructors run derived-to-base.",
      "Each constructor initializes its immediate base, not a non-virtual grandbase.",
      "A middle override is inherited by classes further down the chain.",
    ],
    modern:
      "Mark each overriding function, including a derived destructor, with override. Give the polymorphic root a virtual destructor defaulted in the class. Prefer a short chain, in-class initializers, and composition when a level exists only to reuse a helper.",
    code: `#include <iostream>

class Clock {
protected:
    int ticks_ = 0;

public:
    Clock() { std::cout << "clock ctor" << std::endl; }
    virtual ~Clock() { std::cout << "clock dtor" << std::endl; }

    void advance() { ++ticks_; }
    int ticks() const { return ticks_; }
};

class Stopwatch : public Clock {
    int laps_ = 0;

public:
    Stopwatch() { std::cout << "stopwatch ctor" << std::endl; }
    ~Stopwatch() override { std::cout << "stopwatch dtor" << std::endl; }

    void lap() {
        ++laps_;
        advance();
    }

    int laps() const { return laps_; }
};

class RaceWatch : public Stopwatch {
    int races_ = 0;

public:
    RaceWatch() { std::cout << "race ctor" << std::endl; }
    ~RaceWatch() override { std::cout << "race dtor" << std::endl; }

    void finish() {
        ++races_;
        lap();
    }

    int races() const { return races_; }
};

int main() {
    {
        RaceWatch race;
        race.finish();
        std::cout << "ticks: " << race.ticks() << std::endl;
        std::cout << "laps: " << race.laps() << std::endl;
        std::cout << "races: " << race.races() << std::endl;
    }
    std::cout << "block ended" << std::endl;
    return 0;
}
`,
    check: {
      q: "In a chain Clock, Stopwatch, RaceWatch, which constructor runs first?",
      choices: [
        "RaceWatch, because it is the object the program names.",
        "Clock, the most base class.",
        "Stopwatch, the middle class.",
        "All three at once, in an unspecified order.",
      ],
      answer: 1,
      why: "Constructors of non-virtual bases run from the most base class toward the most derived class.",
    },
  },

  cpp_overloading: {
    lede:
      "Overloading reuses a name for functions or operators that differ in their parameter lists. The choice is made at compile time and is not the same thing as overriding.",
    paragraphs: [
      "Overloading gives one name to several functions, or to several operators, distinguished by their parameter lists. Return type alone does not distinguish overloads. The compiler builds a set of viable candidates and chooses the best conversion sequence. An exact match beats a promotion, which beats a standard conversion. If two candidates are equally good, the call is ambiguous and ill-formed. Overloading is a compile-time choice. It is not the same mechanism as overriding, which selects a virtual function at run time from the dynamic type.",
      "A derived-class function with the same name as a base function hides the base overloads rather than adding to the overload set. A call through the derived type will not consider the hidden base signatures. A using-declaration in the derived class brings the base overloads back into the set. Operator overloading is the same resolution applied to an operator token. Prefer a member for operators that must see private data, or a hidden friend.",
    ],
    points: [
      "Overloads differ by parameter lists; return type alone is not enough.",
      "The best conversion sequence wins, and an equal tie is ill-formed.",
      "A derived name hides base overloads of that name instead of overloading them.",
      "Operator overloading uses ordinary overload resolution on the operator.",
    ],
    modern:
      "=delete an overload that should not be chosen through a conversion, such as a double overload you refuse to narrow into int. Prefer enum class when a set of alternatives would otherwise become a pile of int overloads.",
    code: `#include <iostream>

int volume(int side) {
    std::cout << "cube path" << std::endl;
    return side * side * side;
}

int volume(int width, int height, int depth) {
    std::cout << "box path" << std::endl;
    return width * height * depth;
}

int volume(double) = delete;

struct Vec2 {
    int x = 0;
    int y = 0;

    Vec2 operator+(const Vec2& other) const {
        return Vec2{x + other.x, y + other.y};
    }
};

int main() {
    const int cube = volume(3);
    const int box = volume(2, 3, 4);
    const Vec2 left{1, 2};
    const Vec2 right{4, 6};
    const Vec2 sum = left + right;
    std::cout << "cube: " << cube << std::endl;
    std::cout << "box: " << box << std::endl;
    std::cout << "sum x: " << sum.x << std::endl;
    std::cout << "sum y: " << sum.y << std::endl;
    return 0;
}
`,
    check: {
      q: "What distinguishes two overloaded functions?",
      choices: [
        "Their return types, even when the parameters match.",
        "Their parameter lists.",
        "Whether one of them is virtual.",
        "The order of the definitions in the file.",
      ],
      answer: 1,
      why: "Overload resolution looks at the parameter lists; a different return type alone does not create an overload.",
    },
  },

  cpp_polymorphism: {
    lede:
      "Runtime polymorphism is a virtual call through a base reference or pointer. The function that runs is the override of the object's dynamic type.",
    paragraphs: [
      "Runtime polymorphism means a call through a base reference or pointer can run a derived override. The function must be virtual in the base. The override must match the signature, including const and ref-qualifiers. The call uses the dynamic type of the object, not the static type of the reference. That selection happens at run time through the object's virtual table, unless the compiler can devirtualize a call whose dynamic type is already known.",
      "Static polymorphism is the other family: overloading and templates choose a function at compile time, with no vpointer. Use virtual functions when the set of types is open and callers should depend only on the base. Use templates when the set is known at compile time and you want the concrete type preserved. Objects passed by value slice, so a polymorphic API takes a base reference or a base pointer. The base destructor must be virtual if owners delete through the base.",
    ],
    points: [
      "A virtual call selects the final overrider of the dynamic type.",
      "The override's signature must match, including const.",
      "Pass polymorphic objects by reference or pointer to avoid slicing.",
      "Overloading and templates are compile-time polymorphism, not virtual calls.",
    ],
    modern:
      "Write override on every derived virtual function, default the base's virtual destructor, and hold heap objects in std::unique_ptr to the base. Do not slice, and do not use a raw owning pointer as the polymorphic handle.",
    code: `#include <iostream>

class Shape {
public:
    virtual ~Shape() = default;
    virtual int area() const = 0;
    virtual const char* name() const = 0;
};

class Rect : public Shape {
    int width_;
    int height_;

public:
    Rect(int width, int height) : width_(width), height_(height) {}
    int area() const override { return width_ * height_; }
    const char* name() const override { return "rect"; }
};

class Square : public Shape {
    int side_;

public:
    explicit Square(int side) : side_(side) {}
    int area() const override { return side_ * side_; }
    const char* name() const override { return "square"; }
};

void report(const Shape& shape) {
    std::cout << "name: " << shape.name() << std::endl;
    std::cout << "area: " << shape.area() << std::endl;
}

int main() {
    const Rect page(3, 5);
    const Square tile(4);
    report(page);
    report(tile);
    const Shape& view = tile;
    std::cout << "view area: " << view.area() << std::endl;
    return 0;
}
`,
    check: {
      q: "A Square is passed to a function taking const Shape&. Which area() runs?",
      choices: [
        "Shape::area, because the parameter type is Shape.",
        "Square::area, because the dynamic type is Square and area is virtual.",
        "Both, and the results are added.",
        "Neither, because an abstract function cannot be called.",
      ],
      answer: 1,
      why: "The reference binds to the Square object, and a virtual call uses that dynamic type.",
    },
  },

  cpp_data_abstraction: {
    lede:
      "Data abstraction is a boundary of operations that hides how values are stored. Callers depend on the operations, so the representation can change without them.",
    paragraphs: [
      "Data abstraction presents operations and hides representation. Callers depend on what a type can do, not on how its bytes are arranged. A ledger can offer add, count, and total without publishing the array that stores the entries. Changing that array to a vector later does not change the callers. The abstraction is the set of observable operations and the invariants they preserve. It can be a class, and it can also be a set of free functions on an incomplete type.",
      "Abstraction fails when the header publishes the representation. A public array, a public vector, or a getter that returns a mutable reference to a member lets callers depend on the storage and bypass the operations. A pure virtual base is a stronger form: the caller sees only the interface type, and the concrete representation lives in another class entirely. Do not abstract by adding getters for every field. That preserves the layout in function form and gives callers no invariant.",
    ],
    points: [
      "An abstraction is the operations and invariants callers may rely on.",
      "The representation behind those operations is not part of the contract.",
      "A public data member publishes representation and weakens the abstraction.",
      "A pure virtual base hides the concrete type as well as the storage.",
    ],
    modern:
      "Keep representation private, initialize it in-class or in a constructor initializer list, and return values or std::span views rather than mutable references to members. Let std::vector own the buffer so the class stays on the Rule of Zero.",
    code: `#include <iostream>

class Running {
    int total_ = 0;
    int count_ = 0;

public:
    void add(int value) {
        total_ += value;
        ++count_;
    }

    int count() const { return count_; }
    int total() const { return total_; }

    int mean() const {
        if (count_ == 0) {
            return 0;
        }
        return total_ / count_;
    }
};

int main() {
    Running samples;
    std::cout << "empty mean: " << samples.mean() << std::endl;
    samples.add(10);
    samples.add(3);
    samples.add(5);
    std::cout << "count: " << samples.count() << std::endl;
    std::cout << "total: " << samples.total() << std::endl;
    std::cout << "mean: " << samples.mean() << std::endl;
    samples.add(2);
    std::cout << "count after: " << samples.count() << std::endl;
    std::cout << "total after: " << samples.total() << std::endl;
    std::cout << "mean after: " << samples.mean() << std::endl;
    return 0;
}
`,
    check: {
      q: "What should callers of an abstract data type depend on?",
      choices: [
        "The order and types of its private members.",
        "The operations and the invariants those operations preserve.",
        "The name of the translation unit that defines the class.",
        "A mutable reference to every stored field.",
      ],
      answer: 1,
      why: "The abstraction is the observable behavior, so the private representation can change without changing callers.",
    },
  },

  cpp_data_encapsulation: {
    lede:
      "Encapsulation uses access control so only the class's functions can change its data. Those functions are what keep the object's invariant true.",
    paragraphs: [
      "Encapsulation is the mechanism that enforces a boundary: access specifiers, a small public surface, and member functions that maintain invariants. Abstraction is the decision about which boundary is worth having. You can encapsulate a bad abstraction, and you can describe an abstraction that the language does not enforce. Private data is encapsulation doing work only when the public functions keep the object in a valid state. A setter that assigns any int into a balance that must not be negative is encapsulated syntax around a broken invariant.",
      "Put the invariant in the constructor and in every mutating function. Reject a withdrawal that would make a balance negative, and leave the object unchanged when you reject it. In-class initializers establish the starting state for members a constructor does not mention. Do not return non-const references to private members. That return punches a hole through private and lets callers break the invariant with an ordinary assignment. Friends punch a similar hole and should be rare.",
    ],
    points: [
      "private restricts which code may name the representation.",
      "Invariants belong in the constructor and in every mutating function.",
      "A failed mutation should leave the object in its previous valid state.",
      "A non-const reference to a private member breaks encapsulation.",
    ],
    modern:
      "Use in-class initializers for the safe starting state, keep members private, and =delete operations such as copy when copying would duplicate an identity the invariant forbids. Do not hand out raw pointers to encapsulated storage.",
    code: `#include <iostream>

class Account {
    int balance_ = 0;

public:
    explicit Account(int opening) : balance_(opening < 0 ? 0 : opening) {}

    int balance() const { return balance_; }

    bool deposit(int amount) {
        if (amount <= 0) {
            return false;
        }
        balance_ += amount;
        return true;
    }

    bool withdraw(int amount) {
        if (amount <= 0 || amount > balance_) {
            return false;
        }
        balance_ -= amount;
        return true;
    }
};

int main() {
    Account account(-5);
    std::cout << "opened: " << account.balance() << std::endl;
    std::cout << "bad deposit: " << account.deposit(0) << std::endl;
    std::cout << "deposit: " << account.deposit(40) << std::endl;
    std::cout << "overdraw: " << account.withdraw(100) << std::endl;
    std::cout << "after overdraw: " << account.balance() << std::endl;
    std::cout << "withdraw: " << account.withdraw(15) << std::endl;
    std::cout << "final: " << account.balance() << std::endl;
    return 0;
}
`,
    check: {
      q: "A withdraw that would make the balance negative should do what?",
      choices: [
        "Change the balance and return true so the caller can fix it later.",
        "Leave the balance unchanged and report failure.",
        "Make the member public so the caller can clamp it.",
        "Delete the account object.",
      ],
      answer: 1,
      why: "The invariant is enforced by the member function, so a rejected change must not modify the private state.",
    },
  },

  cpp_interfaces: {
    lede:
      "C++ has no interface keyword. An interface is an abstract class of pure virtual functions plus a virtual destructor, and a derived class supplies the implementations.",
    paragraphs: [
      "C++ has no interface keyword. An interface is a class whose public operations are pure virtual functions and whose destructor is virtual. A pure virtual function has no usable body in the interface and makes the class abstract. You cannot create an object of an abstract type. A derived class that overrides every pure virtual function can be concrete. Callers depend on the interface type, usually through a reference or a unique_ptr, and the concrete type supplies the behavior. That is the language mechanism behind a polymorphic boundary.",
      "A pure specifier equals zero after the virtual function declarator. The derived override should be marked override so a signature mistake does not become an unrelated function. Give the interface a public virtual destructor, defaulted, so deleting through the interface is defined. Do not put data members in the interface. Data belongs to the implementation, where the invariant lives. A derived class that leaves one pure function unimplemented stays abstract and still cannot be constructed.",
    ],
    points: [
      "A pure virtual function makes its class abstract.",
      "An abstract class cannot be instantiated.",
      "A concrete derived class overrides every pure virtual function.",
      "The interface destructor is virtual so deletion through the base is defined.",
    ],
    modern:
      "Declare the interface destructor as virtual ~Interface() = default, mark every implementation override, and own instances with std::unique_ptr to the interface. Keep data out of the interface so implementers follow the Rule of Zero on their own members.",
    code: `#include <iostream>

class Switch {
public:
    virtual ~Switch() = default;
    virtual bool on() const = 0;
    virtual const char* name() const = 0;
};

class Manual : public Switch {
    bool closed_;

public:
    explicit Manual(bool closed) : closed_(closed) {}
    bool on() const override { return closed_; }
    const char* name() const override { return "manual"; }
};

class Timed : public Switch {
    int minute_;

public:
    explicit Timed(int minute) : minute_(minute) {}
    bool on() const override { return minute_ >= 0 && minute_ < 12; }
    const char* name() const override { return "timed"; }
};

void report(const Switch& device) {
    std::cout << "name: " << device.name() << std::endl;
    std::cout << "on: " << device.on() << std::endl;
}

int main() {
    const Manual lever(true);
    const Timed morning(10);
    const Timed evening(15);
    report(lever);
    report(morning);
    report(evening);
    const Switch& view = morning;
    std::cout << "view on: " << view.on() << std::endl;
    return 0;
}
`,
    check: {
      q: "Why can you not declare a variable of the interface type itself?",
      choices: [
        "Interfaces are namespaces, not types.",
        "The class is abstract because it has a pure virtual function.",
        "The compiler deletes every constructor of a class with virtual functions.",
        "A virtual destructor forbids objects with automatic storage.",
      ],
      answer: 1,
      why: "A pure virtual function makes the class abstract, and an abstract class cannot be instantiated.",
    },
  },
};


