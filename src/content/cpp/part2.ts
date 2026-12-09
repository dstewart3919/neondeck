import type { LessonBody } from "./types";

export const part2: Record<string, LessonBody> = {
  cpp_comma_operator: {
    lede: `The comma operator evaluates its left operand, discards that value, then evaluates the right operand and yields the right-hand value. It is not the comma that separates function arguments, declarators, or initializer elements.`,
    paragraphs: [
      `The built-in comma operator evaluates its left operand and discards the value. It then evaluates the right operand, and that value is the value of the whole expression. Side effects on the left complete before the right side starts. Use it only when that order is the point, usually in a for-loop update. Parentheses are required when the comma expression is an operand of another operator.`,
      `Most commas in source code are separators. The comma in a call f(a, b), in the declaration int i = 0, j = 1, and in a brace list does not yield a value. The operator shows up in expression positions. A for update written ++i, --j runs both side effects from left to right, and the loop ignores the result. Separate statements are clearer when either side is long.`,
    ],
    points: [
      `The built-in comma operator evaluates the left operand, discards it, and yields the right operand.`,
      `Side effects of the left operand are sequenced before evaluation of the right operand.`,
      `Commas between arguments, declarators, and initializer elements are separators, not the comma operator.`,
      `Comma has the lowest precedence, so parentheses are required when it is a sub-expression.`,
    ],
    modern: `Do not overload operator; Built-in comma sequences its operands; an overload is an ordinary function call and surprises readers. C++20 did not add a new comma operator, so write two statements when the comma is hard to see.`,
    code: `
#include <iostream>

int main() {
    int x = 0;
    int yielded = (x = 1, x + 3);
    std::cout << "x=" << x << std::endl;
    std::cout << "yielded=" << yielded << std::endl;

    int n = 0;
    int m = (n += 2, n += 3);
    std::cout << "n=" << n << std::endl;
    std::cout << "m=" << m << std::endl;

    int a = 2;
    int b = 5;
    int c = (a += 1, b += 2, a * b);
    std::cout << "a=" << a << std::endl;
    std::cout << "b=" << b << std::endl;
    std::cout << "c=" << c << std::endl;

    int i = 0;
    int j = 3;
    int steps = 0;
    for (; i < j; ++i, --j) {
        std::cout << "i=" << i << " j=" << j << std::endl;
        ++steps;
    }
    std::cout << "steps=" << steps << std::endl;

    int left = 8;
    int right = 9;
    int only_right = (left, right);
    std::cout << "only_right=" << only_right << std::endl;
    std::cout << "left_unchanged=" << left << std::endl;

    return 0;
}
`,
    check: {
      q: `If x starts at 0, what is the value of the expression (x = 1, x + 3), and what is x afterward?`,
      choices: [
        `The expression is 1 and x stays 0, because comma yields the left operand.`,
        `The expression is 4 and x becomes 1, because the assignment runs before x + 3.`,
        `The expression is 3 and x becomes 1, because comma adds its operands.`,
        `The expression is ill-formed, because assignment cannot appear inside a comma expression.`,
      ],
      answer: 1,
      why: `The left operand assigns 1 to x and is discarded. The right operand then reads x and adds 3, so the expression yields 4.`,
    },
  },
  cpp_member_operators: {
    lede: `Member access uses ; on an object and -> on a pointer or on any class that overloads arrow. Pointer-to-member access uses .* and ->*, which name a member without choosing the object until the call.`,
    paragraphs: [
      `For an object p, p.x reads member x and p.sum() calls a member function. If ptr points at that object, ptr->x means (*ptr).x, except that -> can be overloaded and a manual dereference cannot express that overload. Arrow is left-associative, so hp->pt.sum() means (hp->pt).sum(). The parentheses in (*ptr).x matter because . binds tighter than unary *. Writing *ptr.x would apply the dot to the pointer, which is not what you want.`,
      `A pointer to a member is not a pointer to an object. int Point::* mx = &Point::x names the member x. Apply it with p.*mx, or through a pointer with ptr->*mx. A pointer to a member function is called as (p.*method)(), and those parentheses are mandatory because call syntax binds tighter than .*. Subscript and scope resolution are different operators with different rules.`,
    ],
    points: [
      `. accesses a member of an object; -> accesses a member through a pointer or an overloaded arrow.`,
      `ptr->x means (*ptr).x for a raw pointer, but -> can be overloaded and unary * cannot stand in for that overload.`,
      `.* and ->* apply a pointer-to-member to an object or to a pointer.`,
      `A pointer-to-member function call needs parentheses: (obj.*pmf)().`,
    ],
    modern: `Prefer a direct call when you already have the object; Pointer-to-member syntax is rare; std::invoke, available since C++17 and still the clear C++20 tool, calls either form without the .* parentheses. Smart pointers overload -> so ptr->member works without a manual dereference.`,
    code: `
#include <iostream>

struct Point {
    int x;
    int y;
    int sum() const {
        return x + y;
    }
};

struct Holder {
    Point pt;
};

int main() {
    Point p{3, 4};
    std::cout << "dot_x=" << p.x << std::endl;
    std::cout << "dot_sum=" << p.sum() << std::endl;

    Point* ptr = &p;
    std::cout << "arrow_y=" << ptr->y << std::endl;
    std::cout << "arrow_sum=" << ptr->sum() << std::endl;
    std::cout << "star_dot=" << (*ptr).x << std::endl;

    Holder h{{5, 6}};
    Holder* hp = &h;
    std::cout << "nested=" << hp->pt.sum() << std::endl;

    int Point::* mx = &Point::x;
    std::cout << "member_ptr=" << (p.*mx) << std::endl;
    std::cout << "member_arrow=" << (ptr->*mx) << std::endl;

    int (Point::*method)() const = &Point::sum;
    std::cout << "method_ptr=" << (p.*method)() << std::endl;
    std::cout << "method_arrow=" << (ptr->*method)() << std::endl;

    return 0;
}
`,
    check: {
      q: `Which expression applies a pointer-to-member to an object?`,
      choices: [
        `p.x, because the dot always stores a member offset.`,
        `ptr->x, because arrow is only defined for pointers to members.`,
        `p.*mx, where mx has type int Point::*.`,
        `*p, because dereferencing a pointer yields the member.`,
      ],
      answer: 2,
      why: `.* is the pointer-to-member operator for an object. p.x and ptr->x name the member directly, and *p only dereferences an object pointer.`,
    },
  },
  cpp_casting_operators: {
    lede: `C++ has four named casts, and each one permits a different conversion. static_cast converts related types, dynamic_cast checks a polymorphic downcast, const_cast changes const or volatile, and reinterpret_cast reinterprets a pointer or integer value.`,
    paragraphs: [
      `static_cast<int>(3.9) truncates toward zero and yields 3. The same cast walks up a class hierarchy, and it may walk down when you already know the dynamic type. A wrong static downcast is undefined behavior because the compiler inserts no check. dynamic_cast asks the runtime. The source type must be polymorphic, meaning it has at least one virtual function. A failed pointer cast returns nullptr. A failed reference cast throws std::bad_cast. Use the pointer form when failure is an expected result.`,
      `const_cast adds or removes const or volatile and does nothing else. Writing through the resulting pointer is defined only when the actual object was not declared const. reinterpret_cast turns a pointer into a wide enough integer and back, or converts between unrelated pointer types. It is not a safe way to type-pun objects. A C-style cast silently mixes static, const, and reinterpret permissions. Name the cast so the permission is visible.`,
    ],
    points: [
      `static_cast handles numeric conversions and related class pointers, without a runtime check.`,
      `dynamic_cast requires a polymorphic type, returns nullptr on a bad pointer cast, and throws std::bad_cast on a bad reference cast.`,
      `const_cast only adds or removes const or volatile. Writing to a truly const object through it is undefined.`,
      `reinterpret_cast reinterprets pointer or integer values. It does not safely type-pun object representations.`,
    ],
    modern: `For object-representation type punning in C++20, use std::bit_cast when both types are trivially copyable and the same size; That conversion is defined. Do not use a C-style cast or reinterpret_cast for that job.`,
    code: `
#include <bit>
#include <cstdint>
#include <iostream>
#include <typeinfo>

struct Base {
    virtual ~Base() = default;
    int tag = 1;
};

struct Derived : Base {
    int extra = 7;
};

int main() {
    double wide = 3.9;
    double negative = -3.9;
    std::cout << "trunc=" << static_cast<int>(wide) << std::endl;
    std::cout << "trunc_neg=" << static_cast<int>(negative) << std::endl;

    Derived der;
    Base* up = static_cast<Base*>(&der);
    Derived* down = static_cast<Derived*>(up);
    std::cout << "static_down=" << down->extra << std::endl;

    Base only;
    Base* bp = &der;
    Derived* hit = dynamic_cast<Derived*>(bp);
    Derived* miss = dynamic_cast<Derived*>(&only);
    std::cout << "dynamic_hit=" << (hit != nullptr) << std::endl;
    std::cout << "dynamic_miss=" << (miss == nullptr) << std::endl;

    try {
        Derived& bad = dynamic_cast<Derived&>(only);
        std::cout << "ref_cast=" << bad.extra << std::endl;
    } catch (const std::bad_cast&) {
        std::cout << "ref_cast=failed" << std::endl;
    }

    int value = 9;
    const int* view = &value;
    int* editable = const_cast<int*>(view);
    *editable = 10;
    std::cout << "after_const_cast=" << value << std::endl;

    int sample = 42;
    std::uintptr_t raw = reinterpret_cast<std::uintptr_t>(&sample);
    int* back = reinterpret_cast<int*>(raw);
    std::cout << "roundtrip=" << *back << std::endl;

    std::uint32_t bits = 0x3f800000u;
    float one = std::bit_cast<float>(bits);
    std::cout << "bit_cast_is_one=" << (one == 1.0f) << std::endl;

    return 0;
}
`,
    check: {
      q: `Which cast checks a class downcast at runtime and can report failure without undefined behavior?`,
      choices: [
        `static_cast, because every class conversion is checked.`,
        `dynamic_cast, which needs a polymorphic source type.`,
        `reinterpret_cast, because it inspects the dynamic type.`,
        `const_cast, because it removes const and then checks the hierarchy.`,
      ],
      answer: 1,
      why: `dynamic_cast uses runtime type information. A failed pointer cast yields nullptr and a failed reference cast throws std::bad_cast. static_cast does not check.`,
    },
  },
  cpp_pointer_operators: {
    lede: `Unary & takes the address of an object, and unary * dereferences a pointer. Pointer arithmetic and subscripting walk an array by element, not by byte: p[i] means *(p + i).`,
    paragraphs: [
      `If n is an int, &n has type int* and holds the address of that object. Applying * to that pointer reads or writes n. You may form a pointer one past the last element of an array, but you may not dereference it. Subtracting two pointers into the same array yields a ptrdiff_t count of elements, not bytes. Adding an integer moves by that many elements, so the byte stride is the size of the pointed-to type even though the source code counts elements.`,
      `The subscript p[i] is defined as *(p + i), and i[p] means the same thing because addition is commutative. That equivalence is a language rule, not a style to copy. A pointer does not remember how many elements are valid. The type tells you the element size, and the surrounding code must know the length. Dereferencing a null pointer, an uninitialized pointer, or a pointer that does not point at a live object is undefined behavior.`,
    ],
    points: [
      `Unary & forms a pointer to an object. Unary * reads or writes the object that a pointer designates.`,
      `Pointer addition moves in elements. The byte stride is the size of the pointed-to type.`,
      `p[i] is defined as *(p + i). The index and the pointer may be written in either order.`,
      `A pointer does not carry a length. One past the end is a valid address, but dereferencing it is not.`,
    ],
    modern: `In C++20, pass a pointer plus a length as std::span when the callee needs bounds, instead of a bare pointer. Use nullptr, not the macro NULL and not the integer 0, for a pointer that designates no object.`,
    code: `
#include <iostream>

int main() {
    int n = 10;
    int* p = &n;
    std::cout << "value=" << *p << std::endl;
    *p = 12;
    std::cout << "after_store=" << n << std::endl;

    int arr[4] = {10, 20, 30, 40};
    int* q = arr;
    std::cout << "second=" << *(q + 1) << std::endl;
    std::cout << "index=" << q[2] << std::endl;
    std::cout << "swapped_index=" << 3[q] << std::endl;
    std::cout << "delta=" << (q + 3) - q << std::endl;

    int* one_past = q + 4;
    std::cout << "past_minus_begin=" << (one_past - q) << std::endl;
    std::cout << "null_is_null=" << (static_cast<int*>(nullptr) == nullptr) << std::endl;

    int* mid = &arr[1];
    std::cout << "mid=" << *mid << std::endl;
    std::cout << "mid_next=" << *(mid + 1) << std::endl;
    std::cout << "mid_index=" << mid[0] << std::endl;

    return 0;
}
`,
    check: {
      q: `For a pointer p and an integer i, which expression is defined to mean the same thing as p[i]?`,
      choices: [
        `*(p + i), moving i elements, not i bytes.`,
        `*(p + i * sizeof(*p)), because the source expression counts bytes.`,
        `&p + i, because subscripting takes the address of the pointer.`,
        `p + *i, because the index must be dereferenced first.`,
      ],
      answer: 0,
      why: `The language defines E1[E2] as *((E1) + (E2)). Pointer arithmetic already scales by the element size, so the source expression does not multiply by sizeof.`,
    },
  },
  cpp_operators_precedence: {
    lede: `Precedence decides which operator binds first when an expression has no parentheses; Associativity decides the grouping when two operators share a level. Parentheses override both.`,
    paragraphs: [
      `Multiplication binds tighter than addition, so 2 + 3 * 4 is 14, not 20. Logical AND binds tighter than logical OR, so true || false && false groups as true || (false && false), which is true. Postfix ++ binds tighter than unary *, so *p++ means *(p++): the pointer changes, and the dereference uses the old pointer. The parentheses in (*q)++ increment the object instead. When two rows of the table meet, write parentheses rather than making the reader reconstruct the table.`,
      `Assignment is right-associative. y = x = 4 groups as y = (x = 4), so both variables become 4, and the value of an assignment is the value that was stored. Equality binds tighter than bitwise AND, so a & 1 == 0 means a & (1 == 0), which is almost never the test you wanted. The parenthesized form (a & 1) == 0 masks first and then compares. Comma sits at the bottom of the table, below assignment.`,
    ],
    points: [
      `2 + 3 * 4 evaluates the product first and yields 14.`,
      `&& binds tighter than ||, so true || false && false is true.`,
      `*p++ groups as *(p++). (*q)++ increments the pointed-to object instead.`,
      `Assignment associates right to left: y = x = 4 assigns 4 to x and then to y.`,
    ],
    modern: `C++20 adds the three-way operator <=> at the same precedence as <, <=, >, and >=; Do not mix <=> with those operators in one unparenthesized expression. Parentheses still beat a memorized precedence table.`,
    code: `
#include <iostream>

int main() {
    int product_first = 2 + 3 * 4;
    int paren = (2 + 3) * 4;
    std::cout << "product_first=" << product_first << std::endl;
    std::cout << "paren=" << paren << std::endl;

    bool and_first = true || false && false;
    bool grouped = (true || false) && false;
    std::cout << "and_first=" << and_first << std::endl;
    std::cout << "grouped=" << grouped << std::endl;

    int x = 1;
    int y = 0;
    y = x = 4;
    std::cout << "x=" << x << std::endl;
    std::cout << "y=" << y << std::endl;

    int n = 7;
    int* p = &n;
    int star_post = *p++;
    std::cout << "star_post=" << star_post << std::endl;
    std::cout << "n_after_star_post=" << n << std::endl;

    int m = 7;
    int* q = &m;
    int paren_post = (*q)++;
    std::cout << "paren_post=" << paren_post << std::endl;
    std::cout << "m_after=" << m << std::endl;

    int a = 6;
    int bit_eq = a & 1 == 0;
    int bit_paren = (a & 1) == 0;
    std::cout << "bit_eq=" << bit_eq << std::endl;
    std::cout << "bit_paren=" << bit_paren << std::endl;

    return 0;
}
`,
    check: {
      q: `What is the value of the expression true || false && false?`,
      choices: [
        `false, because || is evaluated before &&.`,
        `true, because && binds tighter and false && false is the right operand of ||.`,
        `false, because both operands of || are false.`,
        `The expression is ill-formed, because bool cannot use && and || together.`,
      ],
      answer: 1,
      why: `&& has higher precedence than ||, so the expression groups as true || (false && false). The AND is false, and true || false is true.`,
    },
  },
  cpp_unary_operators: {
    lede: `A unary operator takes one operand; The everyday ones are +, -, !, ~, prefix and postfix ++ and --, unary *, and unary &. Postfix forms yield the old value; prefix forms yield the new value.`,
    paragraphs: [
      `Prefix ++v increments v and yields the new value as an lvalue. Postfix v++ yields the old value, then increments v. If you do not use the old value, write the prefix form. Unary minus negates. Unary plus applies the usual arithmetic promotions and is rarely useful on an int. Logical ! converts its operand to bool and flips it, so !false and !0 are both true. The result of ! is bool. Do not confuse that conversion with bitwise complement.`,
      `Bitwise ~ inverts every bit. C++20 requires two's complement, so ~5 is -6. ~5 is a nonzero integer, so it is true in a boolean context, while !5 is false. Unary * and unary & are the pointer pair: & takes an address and * follows it. sizeof is also unary, and it does not evaluate an operand that is an expression of complete type. Incrementing a bool was removed from the language. In C++20, ++flag on a bool is ill-formed.`,
    ],
    points: [
      `Postfix ++ yields the value before the increment. Prefix ++ yields the value after the increment.`,
      `! converts to bool and negates it. ~ inverts bits and does not produce a bool by itself.`,
      `In C++20 two's complement, ~5 equals -6.`,
      `++ on a bool is ill-formed. Assign true, or write flag = !flag to toggle.`,
    ],
    modern: `Old examples sometimes write ++flag on a bool; That operator was removed in C++17 and is still ill-formed in C++20; assign the bool instead. Prefer prefix ++ when the old value is unused, because postfix may have to materialize a copy.`,
    code: `
#include <iostream>

int main() {
    int v = 5;
    int post = v++;
    std::cout << "post_result=" << post << std::endl;
    std::cout << "after_post=" << v << std::endl;

    int pre = ++v;
    std::cout << "pre_result=" << pre << std::endl;
    std::cout << "after_pre=" << v << std::endl;

    int neg = -v;
    int pos = +v;
    std::cout << "neg=" << neg << std::endl;
    std::cout << "pos=" << pos << std::endl;

    bool flag = false;
    std::cout << "not_flag=" << (!flag) << std::endl;
    std::cout << "not_zero=" << (!0) << std::endl;
    std::cout << "not_five=" << (!5) << std::endl;

    int bits = 5;
    std::cout << "tilde=" << (~bits) << std::endl;
    std::cout << "tilde_is_true=" << (static_cast<bool>(~bits)) << std::endl;

    int n = 12;
    int* p = &n;
    std::cout << "deref=" << (*p) << std::endl;
    std::cout << "addr_matches=" << (p == &n) << std::endl;

    bool on = false;
    on = !on;
    std::cout << "toggled=" << on << std::endl;

    return 0;
}
`,
    check: {
      q: `Start with int v = 5. After int r = v++, what are r and v?`,
      choices: [
        `r is 6 and v is 6, because postfix returns the new value.`,
        `r is 6 and v is 5, because postfix increments the copy only.`,
        `r is 5 and v is 6, because postfix yields the old value and then increments.`,
        `The statement is ill-formed, because postfix ++ cannot initialize an int.`,
      ],
      answer: 2,
      why: `The value of v++ is the value v had before the side effect. v is then incremented from 5 to 6.`,
    },
  },
  cpp_scope_resolution_operator: {
    lede: `The scope resolution operator :: names a declaration in a namespace, a class, or the global scope; It does not select an object; When you need an instance, that object still appears on the left of . or ->.`,
    paragraphs: [
      `A leading :: selects the global namespace. Inside a function that declares its own value, the bare name value is the local, and ::value is the global. A qualified name such as demo::value looks in that namespace and ignores the local. Class qualification names a static member, an enumerator, or a nested type. Box::value is the static data member, shared by the class, not a field of one box. A non-static member still needs an object, as in box.member, because each object has its own copy.`,
      `Out-of-line definitions use the same operator. After declaring static int value inside Box, you define it as int Box::value = 5;, or int demo::Box::value = 5; when Box lives in a namespace. The qualifier on the definition must match the declaration, and you do not repeat static there. :: does not by itself perform virtual dispatch. A qualified call such as obj.Base::id() names the base function and suppresses the virtual call. That is a deliberate choice, not the default.`,
    ],
    points: [
      `::name looks up name in the global namespace and ignores a local of the same name.`,
      `ns::name and Class::member select a namespace member or a class member by qualification.`,
      `A static data member is defined out of line with Class::member. The definition does not repeat static.`,
      `Non-static members still need an object. :: chooses a scope, not an instance.`,
    ],
    modern: `C++20 modules do not change what :: means; Do not dump a namespace into the global scope with a using-directive just to avoid qualification. Qualify the name, or bring one name in with a using-declaration inside a function.`,
    code: `
#include <iostream>

int value = 1;

namespace demo {
int value = 2;

struct Box {
    static int value;
    int member;
    Box() : member(3) {}
    int read() const {
        int value = 4;
        return value + ::value + demo::value + Box::value + member;
    }
};

int Box::value = 5;
}

int main() {
    demo::Box box;
    std::cout << "local_sum=" << box.read() << std::endl;
    std::cout << "global=" << ::value << std::endl;
    std::cout << "namespace_value=" << demo::value << std::endl;
    std::cout << "static_member=" << demo::Box::value << std::endl;
    std::cout << "instance_member=" << box.member << std::endl;

    int value = 9;
    std::cout << "blocked_local=" << value << std::endl;
    std::cout << "forced_global=" << ::value << std::endl;

    return 0;
}
`,
    check: {
      q: `A function declares int value = 4, and the global value is 1. What does ::value name inside that function?`,
      choices: [
        `The global value, which is 1.`,
        `The local value, which is 4.`,
        `Neither. A leading :: is ill-formed when a local hides the name.`,
        `The sum of the local and the global.`,
      ],
      answer: 0,
      why: `A leading :: forces lookup in the global namespace. The local value hides the global name only for unqualified lookup.`,
    },
  },
  cpp_decision_making: {
    lede: `Decision statements pick a branch from a condition. if and if/else choose between statements, switch compares an integral or enumeration value with constant labels, and the conditional operator chooses between two values.`,
    paragraphs: [
      `A condition is contextually converted to bool. Zero, a null pointer, and false take the false branch. Any other integer, and any non-null pointer, takes the true branch. Exactly one side of an if/else runs. A switch jumps to the matching case, or to default if no label matches. Without a break, execution continues into the next case. The conditional operator cond ? a : b yields one of two values. Use it for a short value choice, not for a block of statements that do real work.`,
      `Not every type is a condition. std::string has no conversion to bool, so if (text) is ill-formed; test text.empty() or compare it with another string. A stream has an explicit operator bool, and if (stream) asks whether the stream is still usable. An assignment in a condition, such as if (x = 1), stores 1 and is then true. That is legal and usually a bug. Write == when you meant to compare, and keep warnings on so the compiler can flag the assignment.`,
    ],
    points: [
      `if selects a statement from a condition converted to bool. if/else runs exactly one of the two branches.`,
      `switch matches an integral or enumeration condition against constant case labels.`,
      `The conditional operator chooses between two values and does not replace a multi-statement branch.`,
      `std::string does not convert to bool. A stream's explicit operator bool is what makes if (stream) legal.`,
    ],
    modern: `C++20 still converts conditions contextually to bool, and explicit operator bool is the conversion a class should provide; Do not add an implicit conversion to bool just so an object can sit in an if. For text, call empty() or compare strings.`,
    code: `
#include <iostream>
#include <string>

int main() {
    int score = 82;
    std::string band;
    if (score >= 90) {
        band = "high";
    } else if (score >= 70) {
        band = "mid";
    } else {
        band = "low";
    }
    std::cout << "band=" << band << std::endl;

    int code = 2;
    std::string kind = "other";
    switch (code) {
    case 1:
        kind = "one";
        break;
    case 2:
        kind = "two";
        break;
    default:
        kind = "other";
        break;
    }
    std::cout << "kind=" << kind << std::endl;

    int ready = 1;
    int shipped = ready ? 10 : 0;
    std::cout << "shipped=" << shipped << std::endl;

    std::string text = "kit";
    std::cout << "text_empty=" << text.empty() << std::endl;

    int* ptr = nullptr;
    std::cout << "ptr_is_null=" << (ptr == nullptr) << std::endl;
    int live = 3;
    ptr = &live;
    if (ptr) {
        std::cout << "ptr_target=" << *ptr << std::endl;
    }

    return 0;
}
`,
    check: {
      q: `Which of these is ill-formed as the condition of an if?`,
      choices: [
        `An int, because only bool is allowed.`,
        `A pointer, because pointers do not convert to bool.`,
        `A std::string, because it has no conversion to bool.`,
        `A bool, because if requires an integer comparison.`,
      ],
      answer: 2,
      why: `Conditions contextually convert to bool. Integers, pointers, and bool work. std::string does not convert to bool; test empty() instead.`,
    },
  },
  cpp_if_statement: {
    lede: `An if statement evaluates a condition and, when that condition is true, executes the following statement; When the condition is false, that statement is skipped. Braces make the controlled statement a block of several statements.`,
    paragraphs: [
      `The grammar is if (condition) statement. The statement may be one expression statement or a compound statement in braces. Use braces once the body is more than one line, so a later edit does not attach a new line to the wrong place. The condition converts to bool. if (n) is true when n is not zero. That shorthand is fine for a pointer and unclear for a quantity. Write if (n > 0) when zero is not the boundary you actually care about.`,
      `A name declared in the condition, or in the initializer that may precede it, lives only for the if statement. The form if (int v = next(); v > 0) declares v, initializes it, then tests v > 0. v is in scope in the body and in a matching else, and it is out of scope after the whole if. That is tighter than declaring v one line earlier and leaving it visible for the rest of the function. The initializer runs whether or not the test is true.`,
    ],
    points: [
      `if runs its body only when the condition converts to true. A false condition skips the body.`,
      `The body is one statement. Braces group several statements into that one statement.`,
      `if (n) is true when n is nonzero. Write a relational test when zero is not the real question.`,
      `An if initializer declares a name whose scope is the whole if/else and nothing after it.`,
    ],
    modern: `In C++20, prefer if (int v = next(); v > 0) when v exists only for the test and the branches. That initializer has been legal since C++17 and replaces a variable declared in the enclosing block solely so the if can see it.`,
    code: `
#include <iostream>

int next_code() {
    return 5;
}

int main() {
    int n = 0;
    int ran = 0;
    if (n > 0) {
        ran = 1;
    }
    std::cout << "skipped=" << ran << std::endl;

    n = 4;
    if (n) {
        std::cout << "nonzero=" << n << std::endl;
    }

    if (int v = next_code(); v > 3) {
        std::cout << "init_v=" << v << std::endl;
        std::cout << "init_branch=high" << std::endl;
    } else {
        std::cout << "init_v=" << v << std::endl;
        std::cout << "init_branch=low" << std::endl;
    }

    int temperature = 101;
    if (temperature >= 100) {
        std::cout << "state=hot" << std::endl;
    }
    if (temperature < 32) {
        std::cout << "state=freeze" << std::endl;
    }

    int* ptr = nullptr;
    if (ptr != nullptr) {
        std::cout << "ptr=live" << std::endl;
    } else {
        std::cout << "ptr=null" << std::endl;
    }

    return 0;
}
`,
    check: {
      q: `In if (int v = next_code(); v > 3), where is v in scope?`,
      choices: [
        `Only in the if statement, including its else branch if one is present.`,
        `From the if to the end of the function.`,
        `Only inside the initializer, not in the body.`,
        `The declaration is ill-formed, because if cannot introduce a variable.`,
      ],
      answer: 0,
      why: `Names from an if initializer are scoped to the entire if/else statement and are not visible after it.`,
    },
  },
  cpp_if_else_statement: {
    lede: `if/else runs one of two statements; The else branch runs only when the condition is false. An else if chain is an else whose statement is another if, and the first true test wins.`,
    paragraphs: [
      `After if (condition) statement you may write else statement. If the condition is true, the first statement runs and the else does not. If it is false, only the else runs. There is no third outcome. Both sides should use braces once they hold more than one statement. A one-line if without braces, followed by a second line the author thinks is conditional, is a common bug: the language treats that second line as unconditional. The braces remove the ambiguity for the next edit.`,
      `else if (condition) is not a separate kind of statement. It is an else followed by a nested if. The conditions are tested from top to bottom, and the first true condition selects its body. Later tests are not evaluated. A final else handles every remaining case and keeps the chain exhaustive. If the tests are equality against a small set of integers or enumerators, a switch states that intent more directly. Keep else-if when the tests are ranges or unrelated boolean expressions.`,
    ],
    points: [
      `Exactly one of the if body and the else body runs.`,
      `else if is an else whose statement is another if, tested only if earlier conditions were false.`,
      `In an else-if chain, the first true condition wins and the remaining tests are skipped.`,
      `A final else covers every value the earlier tests did not match.`,
    ],
    modern: `C++20 did not add a new else-if statement; When every test compares one integral or enum value for equality, switch on an enum class instead of a long chain. There is still no switch on std::string.`,
    code: `
#include <iostream>
#include <string>

std::string band_for(int score) {
    if (score >= 90) {
        return "high";
    } else if (score >= 70) {
        return "mid";
    } else if (score >= 50) {
        return "low";
    } else {
        return "fail";
    }
}

int main() {
    std::cout << "b90=" << band_for(90) << std::endl;
    std::cout << "b82=" << band_for(82) << std::endl;
    std::cout << "b50=" << band_for(50) << std::endl;
    std::cout << "b12=" << band_for(12) << std::endl;

    int attempts = 1;
    std::string status;
    if (attempts == 0) {
        status = "idle";
    } else {
        status = "running";
    }
    std::cout << "status=" << status << std::endl;

    int x = 3;
    int y = 3;
    std::string relation;
    if (x > y) {
        relation = "gt";
    } else if (x < y) {
        relation = "lt";
    } else {
        relation = "eq";
    }
    std::cout << "relation=" << relation << std::endl;

    return 0;
}
`,
    check: {
      q: `In an else-if chain, how many branch bodies run when several conditions would be true?`,
      choices: [
        `Only the first true branch. Later conditions are not tested.`,
        `Every true branch, from top to bottom.`,
        `Only the last true branch, because later tests replace earlier ones.`,
        `None, unless a final else is present.`,
      ],
      answer: 0,
      why: `Each else if is nested in the previous else. Once a condition succeeds, its body runs and the nested remainder is skipped.`,
    },
  },
  cpp_nested_if: {
    lede: `A nested if is an if inside the body of another if or else; An else binds to the nearest unmatched if; That is the dangling-else rule. Braces make the intended match obvious.`,
    paragraphs: [
      `You nest a decision when the second test matters only after the first one succeeded. Each inner if has its own condition and its own body. Without braces the program can still be legal, but the control is easy to misread. The match is mechanical: an else pairs with the closest preceding if that does not already have an else, using block structure. Indentation does not participate. The compiler never consults your spaces. A misleading indent will compile and do the other thing.`,
      `In if (a) if (b) x = 1; else x = 2; the else belongs to if (b), not to if (a). When a is true and b is false, x becomes 2. When a is false, neither assignment runs, so x keeps its previous value. Authors often indent that else under if (a) and expect the opposite binding. Put a compound statement on every branch and the grammar matches the page. An early return or a named boolean flattens a deep nest.`,
    ],
    points: [
      `An else binds to the nearest if that does not already have an else.`,
      `Indentation does not affect which if an else belongs to.`,
      `If the outer condition is false, an inner if and its else are both skipped.`,
      `Braces on every branch make the dangling-else match visible and keep later edits on the right test.`,
    ],
    modern: `Always write braces around nested if and else bodies; C++20 has no new dangling-else rule. When the nest is a table of cases, a switch or a sequence of early returns is easier to check than three levels of conditions.`,
    code: `
#include <iostream>
#include <string>

int unbraced(int a, int b) {
    int x = 0;
    if (a)
        if (b)
            x = 1;
        else
            x = 2;
    return x;
}

int outer_else(int a, int b) {
    int x = 0;
    if (a) {
        if (b) {
            x = 1;
        }
    } else {
        x = 3;
    }
    return x;
}

int main() {
    std::cout << "a1_b0=" << unbraced(1, 0) << std::endl;
    std::cout << "a0_b0=" << unbraced(0, 0) << std::endl;
    std::cout << "a1_b1=" << unbraced(1, 1) << std::endl;
    std::cout << "outer_a0=" << outer_else(0, 1) << std::endl;
    std::cout << "outer_a1_b0=" << outer_else(1, 0) << std::endl;
    std::cout << "outer_a1_b1=" << outer_else(1, 1) << std::endl;

    int submitted = 1;
    int score = 88;
    std::string result = "missing";
    if (submitted) {
        if (score >= 90) {
            result = "high";
        } else if (score >= 60) {
            result = "pass";
        } else {
            result = "fail";
        }
    }
    std::cout << "result=" << result << std::endl;

    return 0;
}
`,
    check: {
      q: `In if (a) if (b) x = 1; else x = 2;, what is x when a is true and b is false, if x started at 0?`,
      choices: [
        `0, because a false inner condition skips both assignments.`,
        `2, because the else binds to the inner if (b).`,
        `1, because a true outer condition forces the first assignment.`,
        `The fragment is ill-formed, because an else cannot follow a nested if.`,
      ],
      answer: 1,
      why: `The else pairs with the nearest unmatched if, which is if (b). b is false, so the else assignment sets x to 2.`,
    },
  },
  cpp_switch_statement: {
    lede: `switch jumps to a case label whose constant matches the condition, or to default if nothing matches. Execution then falls through later labels until a break, a return, or the end of the switch.`,
    paragraphs: [
      `The condition is an integral type, an enumeration, or a class type that converts to one of those. Each case label is a constant expression, and two labels in the same switch cannot share a value. There is at most one default. Labels do not end a branch by themselves. After case 1, control enters case 2 unless you break, return, or throw. Fall-through is how two labels share a block, and it is also how a missing break runs the next case by accident.`,
      `A switch does not test ranges and does not compare strings. if/else handles a range such as score >= 90. Text compares with == on std::string, or with a lookup table when the set is large. An initializer may precede the condition: switch (int code = read(); code) introduces code for the whole switch. Prefer an enum class so the labels are Level::mid rather than a bare integer whose meaning lives in a comment. Unscoped enumerators leak into the enclosing scope.`,
    ],
    points: [
      `switch matches one integral or enumeration value against distinct constant case labels.`,
      `Without break or return, control falls into the next case. A label does not end the previous branch.`,
      `default runs when no case matches. Omitting default means a non-matching value runs nothing.`,
      `std::string cannot be the switch condition. Case labels cannot be string literals.`,
    ],
    modern: `Mark an intentional fall-through with [[fallthrough]]; so a C++20 build that warns on implicit fall-through stays quiet, and so the missing break is visibly deliberate; Switch on an enum class. There is still no switch on std::string.`,
    code: `
#include <iostream>
#include <string>

enum class Level { low = 1, mid = 2, high = 3 };

std::string name_of(Level level) {
    switch (level) {
    case Level::low:
        return "low";
    case Level::mid:
        return "mid";
    case Level::high:
        return "high";
    }
    return "unknown";
}

int score_for(int code) {
    int score = 0;
    switch (code) {
    case 1:
        score += 10;
        [[fallthrough]];
    case 2:
        score += 2;
        break;
    default:
        score = -1;
        break;
    }
    return score;
}

int main() {
    std::cout << "level=" << name_of(Level::mid) << std::endl;
    std::cout << "from_one=" << score_for(1) << std::endl;
    std::cout << "from_two=" << score_for(2) << std::endl;
    std::cout << "from_nine=" << score_for(9) << std::endl;

    switch (int code = 2; code) {
    case 1:
        std::cout << "init=one" << std::endl;
        break;
    case 2:
        std::cout << "init=two" << std::endl;
        break;
    default:
        std::cout << "init=other" << std::endl;
        break;
    }

    return 0;
}
`,
    check: {
      q: `A switch has case 1: score += 10; with no break, then case 2: score += 2; break;. score starts at 0 and the condition is 1. What is score?`,
      choices: [
        `10, because a case label always ends the previous branch.`,
        `2, because control jumps to the last matching label only.`,
        `0, because fall-through clears the variable.`,
        `12, because execution continues from case 1 into case 2.`,
      ],
      answer: 3,
      why: `There is no break after case 1, so the statements under case 2 run as well. 10 + 2 is 12. [[fallthrough]] documents that; it does not change the meaning.`,
    },
  },
  cpp_nested_switch: {
    lede: `A switch may contain another switch; Each switch has its own case labels, and a break inside the inner switch leaves only the inner switch. The outer case still needs its own break if you do not want outer fall-through.`,
    paragraphs: [
      `A switch body may contain any statement, including another switch. The inner condition is independent of the outer one. Case constants are compared only with the nearest enclosing switch, so case 1 inside the inner switch does not collide with case 1 in the outer switch. That differs from a goto label, which must be unique in the whole function. You can reuse the same numeric case at each level. Read the braces to see which condition a label belongs to.`,
      `break is not labeled. From an inner switch it transfers control to the statement after that inner switch, which is often still inside an outer case. If the outer case has no break of its own, execution then falls into the next outer case. The inner break did not fail; it never promised to leave the outer switch. Two levels are already hard to scan. Prefer a function for the inner decision so each switch is a flat list of labels and each break has an obvious target.`,
    ],
    points: [
      `Case labels bind to the innermost enclosing switch. The same constant may appear in an outer and an inner switch.`,
      `break leaves only the switch that contains it, not every switch wrapped around that statement.`,
      `After an inner switch finishes, the outer case continues and will fall through unless it breaks too.`,
      `A nested switch does not create a new function. Names declared before it in the outer case are still visible.`,
    ],
    modern: `C++20 has no labeled break; A break in an inner switch never names the outer switch; Prefer a function for the inner decision so each switch is flat. Nested switches remain legal; they are just a poor way to write two independent decisions.`,
    code: `
#include <iostream>

int classify(int group, int item) {
    int code = 0;
    switch (group) {
    case 1:
        switch (item) {
        case 1:
            code = 11;
            break;
        case 2:
            code = 12;
            break;
        default:
            code = 10;
            break;
        }
        break;
    case 2:
        code = 20 + (item == 1 ? 1 : 0);
        break;
    default:
        code = 0;
        break;
    }
    return code;
}

int main() {
    std::cout << "g1_i1=" << classify(1, 1) << std::endl;
    std::cout << "g1_i2=" << classify(1, 2) << std::endl;
    std::cout << "g1_i9=" << classify(1, 9) << std::endl;
    std::cout << "g2_i1=" << classify(2, 1) << std::endl;
    std::cout << "g2_i4=" << classify(2, 4) << std::endl;

    int group = 1;
    int code = 0;
    switch (group) {
    case 1:
        switch (group) {
        case 1:
            code = 5;
            break;
        }
    case 2:
        code += 1;
        break;
    default:
        code = -1;
        break;
    }
    std::cout << "outer_fall=" << code << std::endl;

    return 0;
}
`,
    check: {
      q: `A break inside an inner switch does which of the following?`,
      choices: [
        `It leaves both the inner switch and the outer switch.`,
        `It leaves the function, like return.`,
        `It leaves only the inner switch. The outer case continues after the inner switch.`,
        `It is ill-formed, because break cannot appear in a nested switch.`,
      ],
      answer: 2,
      why: `break targets the innermost switch or loop. Control resumes after the inner switch, still inside the outer case, which needs its own break to avoid fall-through.`,
    },
  },
  cpp_loop_types: {
    lede: `C++ has while, for, and do-while from C, plus the range-based for loop, which walks every element of a range. They differ in when the condition is tested and in what they iterate.`,
    paragraphs: [
      `A while loop tests a condition and then runs the body. If the condition is false at the start, the body never runs. A classic for loop packages an initializer, a condition, and an update around the body. A do-while loop runs the body and then tests, so the body runs at least once, and the statement needs a semicolon after the condition. A range-based for, written for (declaration : range), visits each element of an array, a container, or any object with suitable begin and end.`,
      `Pick the loop from the stop rule. Use range-for when you want every element and do not need the index. Use a classic for when you have an index, a stride, or a numeric range that is not a container. Use while when the update is not naturally an index increment. Use do-while only when the body must happen once before the test. Any of them fails to terminate if the condition never becomes false. The four loops below each add 1, 2, and 3, so each sum is 6.`,
    ],
    points: [
      `while tests before the body and may run zero times.`,
      `A classic for runs its initializer once, tests before each body, and updates after each body.`,
      `do-while tests after the body, so the body runs at least once, and a semicolon follows the condition.`,
      `Range-for visits each element of a range and is the default when the index is irrelevant.`,
    ],
    modern: `In C++20, range-for is the ordinary loop over a container, and std::ranges algorithms plus views cover many loops that used to be written by hand. A classic index for is justified when you need the position or a stride other than one element.`,
    code: `
#include <iostream>

int main() {
    int while_sum = 0;
    int w = 1;
    while (w <= 3) {
        while_sum += w;
        ++w;
    }
    std::cout << "while_sum=" << while_sum << std::endl;

    int for_sum = 0;
    for (int i = 1; i <= 3; ++i) {
        for_sum += i;
    }
    std::cout << "for_sum=" << for_sum << std::endl;

    int do_sum = 0;
    int d = 1;
    do {
        do_sum += d;
        ++d;
    } while (d <= 3);
    std::cout << "do_sum=" << do_sum << std::endl;

    int each_sum = 0;
    int nums[3] = {1, 2, 3};
    for (int n : nums) {
        each_sum += n;
    }
    std::cout << "each_sum=" << each_sum << std::endl;

    int zero_runs = 0;
    while (zero_runs < 0) {
        ++zero_runs;
    }
    std::cout << "while_zero_runs=" << zero_runs << std::endl;

    return 0;
}
`,
    check: {
      q: `Which loop always executes its body at least once?`,
      choices: [
        `while, because the condition is optional.`,
        `The classic for, because the initializer counts as a body.`,
        `do-while, because the condition is tested after the body.`,
        `Range-for, because every range has at least one element.`,
      ],
      answer: 2,
      why: `do-while runs the body, then evaluates the condition. while, for, and range-for can all perform zero iterations.`,
    },
  },
  cpp_while_loop: {
    lede: `A while loop evaluates a condition and executes its body only while that condition stays true. The test happens before every entry, including the first, so the body can run zero times.`,
    paragraphs: [
      `The form is while (condition) statement. The condition converts to bool, with the same rules as if. Each time control reaches the while, the condition is evaluated. A true result runs the body, and then the condition is evaluated again. A false result leaves the loop. Something in the body, or in the condition itself, has to change the state being tested. If the condition stays true, the loop does not terminate. That is a logic bug, not a pattern to copy with an empty body.`,
      `A count from zero up to but not including n is a clear while: start i at 0, test i < n, and increment at the bottom. Forgetting the increment is the usual infinite loop. A read loop often uses while (std::cin >> value), which stops when extraction fails, so the body sees only successful reads. continue jumps back to the test. If it skips the increment, the next test sees the same state and the loop spins.`,
    ],
    points: [
      `The condition is tested before the body. A false condition on entry means zero iterations.`,
      `After each body execution, control returns to the condition. while has no separate update clause.`,
      `The body or the condition must change the tested state, or a true condition never becomes false.`,
      `while (std::cin >> value) stops when extraction fails. The body does not see the failed read.`,
    ],
    modern: `C++20 did not change while; Avoid a bool flag tested only at the top while the real exit is a break buried in the middle. Keep the stop rule visible in the condition, or return from a function when the surrounding work should end too.`,
    code: `
#include <iostream>

int main() {
    int guard = 0;
    int zero_runs = 0;
    while (guard < 0) {
        ++zero_runs;
    }
    std::cout << "zero_runs=" << zero_runs << std::endl;

    int i = 0;
    int sum = 0;
    while (i < 4) {
        sum += i;
        ++i;
    }
    std::cout << "sum=" << sum << std::endl;
    std::cout << "i_after=" << i << std::endl;

    int n = 1;
    int doubles = 0;
    while (n < 20) {
        n *= 2;
        ++doubles;
    }
    std::cout << "n=" << n << std::endl;
    std::cout << "doubles=" << doubles << std::endl;

    int seen = 0;
    int value = 3;
    while (value > 0) {
        seen += value;
        --value;
    }
    std::cout << "seen=" << seen << std::endl;
    std::cout << "value_after=" << value << std::endl;

    return 0;
}
`,
    check: {
      q: `How many times does the body of while (k < 0) ++k; run when k starts at 0?`,
      choices: [
        `Zero times, because the condition is false before the first entry.`,
        `One time, because every loop runs the body before testing.`,
        `It does not compile, because the body must be a brace block.`,
        `It never finishes, because k is not decremented.`,
      ],
      answer: 0,
      why: `while tests first. k < 0 is false when k is 0, so the increment in the body never runs.`,
    },
  },
  cpp_for_loop: {
    lede: `A classic for loop groups an initializer, a condition, and an update around a body. The initializer runs once, the condition is tested before each iteration, and the update runs after the body.`,
    paragraphs: [
      `The header is for (init; condition; update) statement. init may declare the index, so for (int i = 0; i < n; ++i) keeps i local to the loop. That name is visible in the condition, the update, and the body, and it disappears after the loop. The condition is tested first, so an already false test runs the body zero times. After the body, the update runs, then the condition is tested again. continue skips the rest of the body and still runs the update.`,
      `Any of the three clauses may be empty. for (;;) never stops on its own, so write it only when a nearby break or return is the obvious exit. A comma in the update is the comma operator, so ++i, --j changes both counters. A comma in int i = 0, j = n separates declarators; both names share one type. Do not also change the index in the body unless the stride is irregular. If you need every element rather than every index, range-for says that directly.`,
    ],
    points: [
      `init runs once. The condition runs before each body. The update runs after each body, including after continue.`,
      `A variable declared in init is scoped to the for statement and is not visible after it.`,
      `An initially false condition means the body and the update never run.`,
      `In the update, a comma is the comma operator. In int i = 0, j = 1, the comma separates declarators.`,
    ],
    modern: `Use a classic for when you need an index, a stride, or a numeric endpoint. For a pure sequence of numbers in C++20, std::views::iota(0, n) plus a range-for states the range without a mutable index you might change by accident.`,
    code: `
#include <iostream>

int main() {
    int sum = 0;
    for (int i = 0; i < 4; ++i) {
        sum += i;
    }
    std::cout << "sum=" << sum << std::endl;

    int down = 0;
    for (int i = 3; i > 0; --i) {
        down += i;
    }
    std::cout << "down=" << down << std::endl;

    int paired = 0;
    for (int i = 0, j = 3; i < j; ++i, --j) {
        paired += i + j;
        std::cout << "i=" << i << " j=" << j << std::endl;
    }
    std::cout << "paired=" << paired << std::endl;

    int runs = 0;
    for (int i = 5; i < 5; ++i) {
        ++runs;
    }
    std::cout << "zero_runs=" << runs << std::endl;

    int evens = 0;
    for (int i = 0; i < 6; i += 2) {
        evens += i;
    }
    std::cout << "evens=" << evens << std::endl;

    return 0;
}
`,
    check: {
      q: `In for (int i = 0; i < 2; ++i), when does ++i run?`,
      choices: [
        `Before the condition, so the body first sees i equal to 1.`,
        `After each execution of the body, and also when continue skips the rest of the body.`,
        `Only after the condition becomes false.`,
        `Once, together with the initializer, before the first test.`,
      ],
      answer: 1,
      why: `The update clause runs after the body and before the next condition test. continue jumps to that update rather than past it.`,
    },
  },
  cpp_do_while_loop: {
    lede: `do-while executes the body first and tests the condition afterward; The body therefore runs at least once, even when the condition is already false. A semicolon is required after the condition.`,
    paragraphs: [
      `The statement is do statement while (condition);. The trailing semicolon belongs to the grammar. Omit it and the next token is parsed as a continuation. The condition uses the same bool conversion as while. After the body, a true condition returns to the top and a false one ends the loop. A body that sets the stopping state still finishes the iteration it is in. That shape fits ask once, then repeat only if the answer is invalid.`,
      `do-while is the wrong loop for process every item, and do nothing if the container is empty. A while or a range-for already expresses zero iterations. break leaves without performing the test. continue jumps to the test, not to the first line of the body. A variable declared inside the do block is not in scope in the condition, because the condition sits outside that block. Declare the state the condition needs before the do, or the program will not compile.`,
    ],
    points: [
      `The body runs once before the condition is evaluated.`,
      `A semicolon is required after while (condition).`,
      `continue in a do-while jumps to the condition, not back to the first line of the body.`,
      `A name declared inside the do block is not visible in the condition. Declare it before the loop.`,
    ],
    modern: `do-while fits run once, then repeat while invalid; It is the wrong shape for a container that might be empty; C++20 range-for and spans replace the buffer-walking do-while loops common in older C. Keep do-while when one unconditional attempt is part of the problem.`,
    code: `
#include <iostream>

int main() {
    int n = 5;
    int runs = 0;
    do {
        ++runs;
        std::cout << "body_n=" << n << std::endl;
    } while (n < 0);
    std::cout << "false_cond_runs=" << runs << std::endl;

    int value = 1;
    int sum = 0;
    int steps = 0;
    do {
        sum += value;
        ++value;
        ++steps;
    } while (value <= 3);
    std::cout << "sum=" << sum << std::endl;
    std::cout << "steps=" << steps << std::endl;

    int countdown = 3;
    int last = 0;
    do {
        last = countdown;
        --countdown;
    } while (countdown > 0);
    std::cout << "last=" << last << std::endl;
    std::cout << "countdown=" << countdown << std::endl;

    return 0;
}
`,
    check: {
      q: `What does do { ++runs; } while (n < 0); do when n is 5 and runs starts at 0?`,
      choices: [
        `It sets runs to 1, because the body runs once before the false test.`,
        `It leaves runs at 0, because a false condition skips the body.`,
        `It never finishes, because the semicolon repeats the loop.`,
        `It is ill-formed, because the condition must be true on the first test.`,
      ],
      answer: 0,
      why: `do-while does not consult the condition until the body has finished. n < 0 is then false, so there is no second pass.`,
    },
  },
  cpp_foreach_loop: {
    lede: `A range-based for loop visits every element of a range: for (declaration : range) statement; The range is an array, a container, or any object for which begin and end can be found. The loop variable names each element in turn.`,
    paragraphs: [
      `The range expression is evaluated once, then the loop walks from begin to end. auto by value copies the element. auto& names the element, so an assignment through it writes into the container. const auto& reads without a copy, which is the right default. The difference matters for std::string and other owning types. Copying every string just to look at it is real work, and writing through a copy does not change the container.`,
      `A built-in array works in range-for because it has not decayed, so the bound is still visible. A pointer has no end and cannot be the range. Do not add or erase elements while the loop is walking a container unless iterators stay valid. C++20 allows an init-statement: for (std::array<int, 3> vals{2, 4, 6}; int v : vals). vals lives for the loop only.`,
    ],
    points: [
      `Range-for evaluates the range once and visits each element from begin to end.`,
      `auto copies, auto& can modify the element, and const auto& reads without copying.`,
      `A built-in array keeps its bound in a range-for. A decayed pointer cannot be the range.`,
      `The C++20 init-statement introduces a name that exists only for the duration of the loop.`,
    ],
    modern: `Bind elements as const T& when you only read, and as T& when you write; auto by value is a copy. The C++20 init-statement keeps the range object in the loop's scope instead of leaking that name into the rest of the function.`,
    code: `
#include <array>
#include <iostream>
#include <string>

int main() {
    int nums[4] = {3, 5, 7, 9};
    int sum = 0;
    for (int n : nums) {
        sum += n;
    }
    std::cout << "sum=" << sum << std::endl;

    for (int& n : nums) {
        n += 1;
    }
    std::cout << "first_after=" << nums[0] << std::endl;
    std::cout << "last_after=" << nums[3] << std::endl;

    std::string word = "c++";
    std::string spelled;
    for (const char& ch : word) {
        spelled += ch;
        spelled += ' ';
    }
    std::cout << "spelled=" << spelled << std::endl;

    int init_sum = 0;
    for (std::array<int, 3> vals{2, 4, 6}; int v : vals) {
        init_sum += v;
    }
    std::cout << "init_sum=" << init_sum << std::endl;

    int sizes = 0;
    std::string items[2] = {"aa", "bbb"};
    for (const std::string& item : items) {
        sizes += static_cast<int>(item.size());
    }
    std::cout << "sizes=" << sizes << std::endl;

    return 0;
}
`,
    check: {
      q: `Which range-for binding reads every element without copying it?`,
      choices: [
        `for (auto item : items), because auto deduces a reference.`,
        `for (auto* item : items), because every element is a pointer.`,
        `for (const auto& item : items), which binds a const reference.`,
        `for (const auto item : items), because const suppresses the copy.`,
      ],
      answer: 2,
      why: `auto and const auto deduce a value and copy the element. const auto& names the existing element and cannot modify it.`,
    },
  },
  cpp_nested_loops: {
    lede: `A nested loop is a loop inside the body of another loop; For each outer iteration, the inner loop runs from its own start to its own end. Inner-body executions are the product of the two trip counts.`,
    paragraphs: [
      `If the outer loop runs R times and the inner loop runs C times, the inner body runs R * C times unless a break cuts a trip short. That product is the cost of the nest. The inner initializer runs again on every outer iteration, so an inner counter starts over each time. A counter declared outside both loops keeps growing. Name indexes after the axes. An inner declaration that hides the outer index makes the inner test look at the wrong variable.`,
      `break and continue apply only to the innermost loop that contains them. An inner break ends that inner loop, then the outer loop takes its next iteration. The outer loop does not stop. C++ has no labeled break. If both loops should stop together, return from a function that contains them, or set a flag the outer condition checks. The return is clearer, because a flag tested in the wrong place lets the outer loop take an extra trip.`,
    ],
    points: [
      `The inner loop restarts for every iteration of the outer loop.`,
      `Inner-body executions multiply: R outer trips times C inner trips, unless a break cuts one short.`,
      `break and continue affect only the innermost enclosing loop.`,
      `C++ has no labeled break. Return from a function, or test a flag, to stop an outer loop from the inside.`,
    ],
    modern: `C++20 still has no labeled break, and std::views::cartesian_product arrives only in C++23; A nested loop remains the direct C++20 way to walk a row-column grid. When both loops should end together, return from a helper instead of using goto.`,
    code: `
#include <iostream>

int main() {
    int visits = 0;
    int weighted = 0;
    for (int row = 0; row < 2; ++row) {
        for (int col = 0; col < 3; ++col) {
            int prod = (row + 1) * (col + 1);
            weighted += prod;
            ++visits;
            std::cout << "row=" << row << " col=" << col
                      << " prod=" << prod << std::endl;
        }
    }
    std::cout << "visits=" << visits << std::endl;
    std::cout << "weighted=" << weighted << std::endl;

    int inner_breaks = 0;
    for (int i = 0; i < 3; ++i) {
        for (int j = 0; j < 3; ++j) {
            if (j == 1) {
                break;
            }
            ++inner_breaks;
        }
    }
    std::cout << "inner_breaks=" << inner_breaks << std::endl;

    int triangle = 0;
    for (int r = 1; r <= 3; ++r) {
        for (int c = 1; c <= r; ++c) {
            ++triangle;
        }
    }
    std::cout << "triangle=" << triangle << std::endl;

    return 0;
}
`,
    check: {
      q: `An inner loop executes break. What happens to the outer loop?`,
      choices: [
        `The outer loop stops as well, because break leaves every loop.`,
        `The inner loop stops, and the outer loop continues with its next iteration.`,
        `The program is ill-formed, because break cannot appear in a nested loop.`,
        `The outer loop restarts from its initializer.`,
      ],
      answer: 1,
      why: `break targets only the innermost loop. After the inner loop ends, the outer loop performs its update and tests its condition again.`,
    },
  },
  cpp_break_statement: {
    lede: `break leaves the innermost switch or loop that encloses it; It does not leave an if, and it does not leave an outer loop. Execution continues at the statement after that switch or loop.`,
    paragraphs: [
      `Inside a loop, break is an early exit: a search stops at the first match, or a scan stops at a sentinel. Later statements in that body do not run, and a for-loop update does not run for that iteration. Inside a switch, break ends the case so later labels do not run. A break in a switch that sits inside a loop leaves the switch only. The loop continues. To leave the loop, put the break outside the switch, or set a flag the loop then tests.`,
      `break cannot target an if or a block you opened only for scope. if (bad) break; is ill-formed unless a loop or switch encloses it. There is no break label; form. To leave two nested loops, return from a function that contains them. The return gives the exit a name and a type. A flag is the alternative when the surrounding function still has work after both loops: set it, break the inner loop, and test it before the outer loop continues.`,
    ],
    points: [
      `break leaves the innermost enclosing loop or switch, then runs the statement after it.`,
      `break inside a switch does not leave a loop that encloses that switch.`,
      `break is ill-formed when no loop or switch encloses it. It does not apply to if.`,
      `A for-loop update does not run on the iteration that executes break.`,
    ],
    modern: `C++20 still has no labeled break, so do not use goto to leave a nested loop in new code. Put the loops in a function and return when the search is finished; the return type documents the result, which a bare break cannot do.`,
    code: `
#include <iostream>

int main() {
    int data[5] = {4, 8, 0, 7, 1};
    int total = 0;
    int seen = 0;
    for (int i = 0; i < 5; ++i) {
        if (data[i] == 0) {
            break;
        }
        total += data[i];
        ++seen;
    }
    std::cout << "total=" << total << std::endl;
    std::cout << "seen=" << seen << std::endl;

    int inner_stops = 0;
    for (int i = 0; i < 3; ++i) {
        for (int j = 0; j < 3; ++j) {
            if (j == 1) {
                break;
            }
            ++inner_stops;
        }
    }
    std::cout << "inner_stops=" << inner_stops << std::endl;

    int code = 2;
    int score = 0;
    for (int i = 0; i < 3; ++i) {
        switch (code) {
        case 2:
            score += 1;
            break;
        default:
            score += 10;
            break;
        }
    }
    std::cout << "score=" << score << std::endl;

    return 0;
}
`,
    check: {
      q: `A break appears inside a switch, and that switch is inside a for loop. What does the break leave?`,
      choices: [
        `Only the switch. The for loop continues with the next iteration.`,
        `Only the for loop. The rest of the switch still runs.`,
        `Both the switch and the for loop.`,
        `Neither. break inside switch is ill-formed when a loop is also present.`,
      ],
      answer: 0,
      why: `break selects the innermost switch or loop. The switch is closer than the for, so the loop proceeds after the switch statement finishes.`,
    },
  },
  cpp_continue_statement: {
    lede: `continue skips the rest of the current iteration of the innermost enclosing loop; A while or do-while then evaluates its condition. A for loop runs its update clause first, then evaluates its condition.`,
    paragraphs: [
      `Use continue when the rest of the body does not apply and the loop should keep going. On an even value, continue; otherwise add it. Statements after continue do not run on that iteration. Unlike break, continue does not leave the loop. When the rest of the body is one line, an if around that line is often clearer. Put continue next to its test when the following body is long enough that an if would bury the condition.`,
      `The target is a loop, not a switch. continue inside a switch is legal only when a loop encloses that switch, and it continues the loop rather than the next case. Fall-through moves between labels. In a for loop, continue still runs the update, so the index changes. In a while loop, continue jumps to the condition. An increment below that continue is skipped, and the loop can spin. Put the increment where continue cannot bypass it.`,
    ],
    points: [
      `continue ends the current iteration of the innermost loop and starts the next one.`,
      `In a for loop, the update clause still runs after continue.`,
      `In a while loop, continue jumps to the condition. An increment below the continue is skipped.`,
      `continue inside a switch continues the enclosing loop. It does not go to the next case.`,
    ],
    modern: `C++20 does not give continue a label, so a continue nested in a switch continues the nearest loop and is easy to misread. Keep switch cases free of continue, or use std::views::filter when the loop exists only to skip elements.`,
    code: `
#include <iostream>

int main() {
    int kept = 0;
    for (int n = 1; n <= 5; ++n) {
        if (n % 2 == 0) {
            continue;
        }
        kept += n;
    }
    std::cout << "kept=" << kept << std::endl;

    int odds = 0;
    int n = 0;
    while (n < 5) {
        ++n;
        if (n % 2 == 0) {
            continue;
        }
        odds += n;
    }
    std::cout << "odds=" << odds << std::endl;

    int hits = 0;
    for (int i = 0; i < 3; ++i) {
        switch (i) {
        case 1:
            continue;
        default:
            break;
        }
        ++hits;
    }
    std::cout << "hits=" << hits << std::endl;

    int partial = 0;
    for (int i = 0; i < 4; ++i) {
        if (i == 2) {
            continue;
        }
        partial += i;
    }
    std::cout << "partial=" << partial << std::endl;

    return 0;
}
`,
    check: {
      q: `What does continue do inside the body of a classic for loop?`,
      choices: [
        `It leaves the loop immediately, and the update clause does not run.`,
        `It skips the rest of the body, runs the update clause, then tests the condition.`,
        `It jumps to the next case label when the for loop contains a switch.`,
        `It restarts the loop from the initializer.`,
      ],
      answer: 1,
      why: `continue in a for loop jumps to the update expression, then the condition is tested. It does not abandon the increment.`,
    },
  },
  cpp_goto_statement: {
    lede: `goto transfers control to a labeled statement in the same function; The sample below uses it once to leave two nested loops. Ordinary C++ should not do that.`,
    paragraphs: [
      `A label is an identifier followed by a colon, and goto label; jumps there. Both must be in the same function. You may jump out of a block, and C++ runs destructors for automatic objects whose scope you leave. You may not jump past the initialization of a variable. The function is ill-formed if a jump skips a declaration with an initializer. Forward and backward jumps are allowed only when that rule is satisfied.`,
      `Old code uses goto to leave several nested loops, because break only leaves the inner one. The sample counts steps until row 1 and column 1, then jumps to done. That compiles, and it is still a bad default. A reader must search for the label, and a later declaration between the goto and the label makes the function ill-formed. Return from a helper, or set a flag the outer loop tests.`,
    ],
    points: [
      `goto jumps to a label in the same function. Labels are not case labels and are not scoped to a loop.`,
      `Jumping out of a block runs destructors for automatic objects you leave.`,
      `Jumping over the initialization of a variable is ill-formed.`,
      `break cannot name an outer loop. That gap is why old code used goto, not why new code should.`,
    ],
    modern: `You almost never want goto: it hides the exit, and a declaration placed between the jump and the label will not compile. In C++20, return from a small function or break a single loop so the exit stays next to the condition that caused it.`,
    code: `
#include <iostream>

int main() {
    int steps = 0;
    int found_row = -1;
    int found_col = -1;
    for (int row = 0; row < 4; ++row) {
        for (int col = 0; col < 4; ++col) {
            ++steps;
            if (row == 1 && col == 1) {
                found_row = row;
                found_col = col;
                goto done;
            }
        }
    }
done:
    std::cout << "steps=" << steps << std::endl;
    std::cout << "found_row=" << found_row << std::endl;
    std::cout << "found_col=" << found_col << std::endl;
    std::cout << "arrived=1" << std::endl;

    int pair = (found_row + 1) * (found_col + 1);
    std::cout << "pair=" << pair << std::endl;

    return 0;
}
`,
    check: {
      q: `Which jump is ill-formed?`,
      choices: [
        `goto that leaves a nested loop for a label later in the same function.`,
        `goto that jumps backward to a label above the goto, in the same function.`,
        `goto that leaves a block and causes a local object's destructor to run.`,
        `goto that jumps forward over a declaration with an initializer.`,
      ],
      answer: 3,
      why: `A goto may leave a scope, and destructors run for objects whose lifetime ends. It may not skip the initialization of a variable. That program is ill-formed.`,
    },
  },
  cpp_return_statement: {
    lede: `return leaves the current function; In a value-returning function it also supplies the result. A void function may return with no operand, and falling off the end of a non-void function other than main is undefined behavior.`,
    paragraphs: [
      `return exits the function immediately. Later statements in that function do not run. Each call has its own activation, so a return ends only that call. Use an early return to reject a bad argument before the rest of the body, which is often clearer than wrapping the real work in else. A void function uses a bare return; to leave early. Reaching the closing brace of a void function returns. A non-void function must produce a value on every path.`,
      `The returned value initializes the caller's result. Returning a local by value is safe; the caller receives a copy, or the copy is elided. Returning a reference or pointer to a local is not safe, because the local dies when the function returns. main is special: reaching its closing brace returns 0. Other non-void functions do not have that rule. Write the return anyway, including in main, so every path stays obvious.`,
    ],
    points: [
      `return leaves the function immediately. Code after that return in the same function does not run.`,
      `A void function may use a bare return; to exit early. Falling off the end of a void function is allowed.`,
      `Falling off the end of a non-void function other than main is undefined behavior.`,
      `Returning a reference or pointer to a local variable dangles as soon as the function returns.`,
    ],
    modern: `Falling off a non-void function is undefined behavior; main is the exception and returns 0, but write the return anyway. C++17 guaranteed copy elision means return Widget{...}; can construct the result in place, so do not return a pointer to a local to avoid a copy.`,
    code: `
#include <iostream>
#include <string>

std::string sign_name(int n) {
    if (n < 0) {
        return "negative";
    }
    if (n > 0) {
        return "positive";
    }
    return "zero";
}

int clamp(int n, int limit) {
    if (n > limit) {
        return limit;
    }
    if (n < 0) {
        return 0;
    }
    return n;
}

void report(int n) {
    if (n == 0) {
        std::cout << "skipped=1" << std::endl;
        return;
    }
    std::cout << "skipped=0" << std::endl;
    std::cout << "value=" << n << std::endl;
}

int main() {
    std::cout << "neg=" << sign_name(-4) << std::endl;
    std::cout << "pos=" << sign_name(4) << std::endl;
    std::cout << "zero=" << sign_name(0) << std::endl;
    std::cout << "clamp_hi=" << clamp(9, 5) << std::endl;
    std::cout << "clamp_lo=" << clamp(-2, 5) << std::endl;
    std::cout << "clamp_mid=" << clamp(3, 5) << std::endl;
    report(0);
    report(8);
    return 0;
}
`,
    check: {
      q: `What happens if a non-void function other than main reaches its closing brace without a return?`,
      choices: [
        `It returns 0, the same rule main uses.`,
        `It is always a compile error, even when other paths return a value.`,
        `The behavior is undefined.`,
        `It returns a default-constructed object of the return type.`,
      ],
      answer: 2,
      why: `Only main may fall off the end, and that is defined as returning 0. Any other non-void function that does so has undefined behavior.`,
    },
  },
  cpp_strings: {
    lede: `std::string owns a contiguous sequence of char; It is the ordinary string type. A string literal such as "kit" has type const char[4], including the terminating zero, and it converts to std::string when you ask it to.`,
    paragraphs: [
      `Construct a string from a literal, from another string, or empty. size() is how many char elements it holds. c_str() adds a zero after those elements so C functions can read them; that zero is not part of size(). operator[] does not check the index. at() checks and throws std::out_of_range when the index is past the end. Assignment copies characters into the string's own storage. You do not delete a std::string; its destructor releases any buffer it owns.`,
      `Short strings are often stored inside the object itself, which is why copying a short string is cheap and why sizeof(std::string) is the size of the object, not the text. Do not manage ordinary text with new char[] and strlen. That pair loses the length as soon as a zero appears, and it puts the delete on you. C++20 adds starts_with and ends_with on std::string. Pass std::string_view when a function only reads characters and does not need to own or extend them. Keep std::string when the function stores the text.`,
    ],
    points: [
      `std::string owns its characters. Destroying the string releases the buffer; you do not call delete on it.`,
      `size() is the number of char elements. c_str() adds a terminator after them for C interfaces.`,
      `operator[] does not bounds-check. at() throws std::out_of_range on a bad index.`,
      `C++20 std::string has starts_with and ends_with. std::string_view is the non-owning read-only view.`,
    ],
    modern: `Use std::string for owned text and std::string_view when you only look at characters; A char* plus strlen is the outdated default. C++20 starts_with and ends_with replace hand-written prefix scans on std::string.`,
    code: `
#include <iostream>
#include <string>

int main() {
    std::string path = "src/main.cpp";
    std::cout << "path=" << path << std::endl;
    std::cout << "size=" << path.size() << std::endl;
    std::cout << "first=" << path[0] << std::endl;
    std::cout << "at_last=" << path.at(path.size() - 1) << std::endl;

    std::cout << "starts=" << path.starts_with("src") << std::endl;
    std::cout << "ends=" << path.ends_with(".cpp") << std::endl;
    std::cout << "contains_slash=" << (path.find('/') != std::string::npos) << std::endl;

    std::string copy = path;
    copy[0] = 'S';
    std::cout << "copy=" << copy << std::endl;
    std::cout << "path_unchanged=" << path << std::endl;

    std::string empty;
    std::cout << "empty=" << empty.empty() << std::endl;
    empty = "kit";
    std::cout << "assigned=" << empty << std::endl;

    bool bad = false;
    try {
        char ch = path.at(path.size());
        std::cout << "oob=" << ch << std::endl;
    } catch (const std::out_of_range&) {
        bad = true;
    }
    std::cout << "at_threw=" << bad << std::endl;

    return 0;
}
`,
    check: {
      q: `Which std::string operation throws if the index is past the last character?`,
      choices: [
        `operator[], which always checks the index.`,
        `at(), which throws std::out_of_range.`,
        `c_str(), which throws if the string is empty.`,
        `size(), which throws when the string contains a space.`,
      ],
      answer: 1,
      why: `operator[] does not check. at() does, and a failed check throws std::out_of_range. size() and c_str() do not throw for being empty.`,
    },
  },
  cpp_loop_through_a_string: {
    lede: `You walk a std::string with an index from 0 to size() - 1, or with a range-for that yields each char; Both visit every element, including spaces. Neither stops at an embedded zero the way strlen does.`,
    paragraphs: [
      `An index loop makes the position available: for (std::size_t i = 0; i < word.size(); ++i) reads word[i]. Use an unsigned size type so the comparison with size() does not mix a signed int with size_t. The body can write word[i] when word is not const. A range-for hides the index and is the better loop when you only need the character. for (char ch : word) copies each char. for (char& ch : word) lets you modify the string in place. const char& is the read-only binding.`,
      `char may be signed, so a byte above 127 looks negative if you promote it to int. Cast to unsigned char before you treat the value as a byte. The loop still visits one char per element; the cast only changes the interpretation. Range-for does not allocate and does not see a separate terminator. If you need the position as well as the character, use the index. Do not call strlen on each iteration.`,
    ],
    points: [
      `An index loop from 0 to size() - 1 can read or write each char and knows the position.`,
      `Range-for visits each char. char copies, char& can modify, and const char& only reads.`,
      `The loop does not stop at an embedded zero. size() elements are visited.`,
      `char may be signed. Cast to unsigned char before using a value above 127 as a byte.`,
    ],
    modern: `Range-for is the C++20 default when the index does not matter; Cast to unsigned char before arithmetic on a raw byte, because char may be signed. std::string_view loops the same way and does not allocate a copy of the text.`,
    code: `
#include <iostream>
#include <string>

int main() {
    std::string word = "Code";
    std::string indexed;
    for (std::size_t i = 0; i < word.size(); ++i) {
        indexed += word[i];
        std::cout << "i=" << i << " ch=" << word[i] << std::endl;
    }
    std::cout << "indexed=" << indexed << std::endl;

    int letters = 0;
    for (const char ch : word) {
        if (ch != ' ') {
            ++letters;
        }
    }
    std::cout << "letters=" << letters << std::endl;

    std::string lower = "Ab";
    for (char& ch : lower) {
        if (ch >= 'A' && ch <= 'Z') {
            ch = static_cast<char>(ch - 'A' + 'a');
        }
    }
    std::cout << "lower=" << lower << std::endl;

    int sum = 0;
    std::string raw = "ab";
    raw.push_back(static_cast<char>(0));
    raw.push_back('c');
    for (unsigned char byte : raw) {
        sum += byte;
    }
    std::cout << "bytes=" << raw.size() << std::endl;
    std::cout << "byte_sum=" << sum << std::endl;

    return 0;
}
`,
    check: {
      q: `What does for (char ch : word) do on each iteration?`,
      choices: [
        `It binds a reference, so assigning to ch changes word.`,
        `It copies the current char into ch. Assigning to ch does not change word.`,
        `It stops at the first space.`,
        `It yields std::string elements, one word at a time.`,
      ],
      answer: 1,
      why: `auto and a plain char are by value. ch is a copy of the element. Use char& when the loop should write back into the string.`,
    },
  },
  cpp_string_length: {
    lede: `std::string::size() and std::string::length() are the same function; Both return the number of char elements in constant time. Neither is strlen, and neither is sizeof.`,
    paragraphs: [
      `size() and length() both return std::size_t. They count every char the string stores, including spaces and any zero bytes you inserted yourself. empty() is true exactly when that count is zero. capacity() is different: it is how many chars the string can hold without allocating again, and it may be larger than size(). resize(n) changes the length, filling new chars with zero char if you do not pass a fill. reserve(n) changes capacity only and leaves size() alone. Do not use capacity when you meant the length of the text.`,
      `sizeof on a std::string is the size of the object, not the character count. strlen(s.c_str()) walks until a zero and returns that distance. A zero you pushed into the middle stops strlen, while size() still reports the full length. Prefer size() or length() for std::string. They are equivalent; size() matches other containers. sizeof sees a C array bound only before that array decays to a pointer.`,
    ],
    points: [
      `size() and length() return the same size_t count of char elements, in constant time.`,
      `empty() is true when size() is zero. capacity() is storage, not length.`,
      `resize changes the length. reserve changes capacity and does not change size().`,
      `sizeof(std::string) is the object, not the text. strlen stops at the first zero byte.`,
    ],
    modern: `size() and length() are both O(1) and count char elements, including a zero you inserted; strlen stops at the first zero and is the wrong tool for std::string. sizeof on a string object is not the character count, and C++20 did not change these meanings.`,
    code: `
#include <cstring>
#include <iostream>
#include <string>

int main() {
    std::string word = "tuple";
    std::cout << "size=" << word.size() << std::endl;
    std::cout << "length=" << word.length() << std::endl;
    std::cout << "same=" << (word.size() == word.length()) << std::endl;
    std::cout << "empty=" << word.empty() << std::endl;
    std::cout << "sizeof_is_length=" << (sizeof(word) == word.size()) << std::endl;

    std::string grown = word;
    std::size_t before = grown.capacity();
    grown.reserve(64);
    std::cout << "size_after_reserve=" << grown.size() << std::endl;
    std::cout << "capacity_grew=" << (grown.capacity() >= before) << std::endl;

    grown.resize(3);
    std::cout << "resized=" << grown << std::endl;
    std::cout << "resized_size=" << grown.size() << std::endl;

    std::string raw = "ab";
    raw.push_back(static_cast<char>(0));
    raw.push_back('c');
    std::cout << "raw_size=" << raw.size() << std::endl;
    std::cout << "strlen_stops=" << std::strlen(raw.c_str()) << std::endl;

    return 0;
}
`,
    check: {
      q: `Which call stops at the first zero byte instead of reporting every char std::string stores?`,
      choices: [
        `size()`,
        `length()`,
        `strlen applied to c_str()`,
        `empty()`,
      ],
      answer: 2,
      why: `size() and length() count elements, including an embedded zero. strlen walks the C string from c_str() and stops at the first zero.`,
    },
  },
  cpp_string_concatenation: {
    lede: `operator+ builds a new std::string from two pieces and does not modify its operands. operator+= and append add characters onto an existing string, which may reallocate when capacity runs out.`,
    paragraphs: [
      `a + b copies both sides into a new string and leaves a and b alone. A chain of several pieces with operator+ builds temporaries, which is fine for a short phrase. Inside a loop that grows one result, each assignment of a + piece can copy the whole prefix again. Use += or append on one string there. The left operand changes; the right does not. strcat is the wrong tool: it expects a C buffer you sized yourself, not a std::string.`,
      `If you know the final length, call reserve before the loop so the string can allocate once. reserve does not change size(); it only prepares storage. append and += may still reallocate when the reserve was too small, and pointers into the string are then invalidated. operator+ never invalidates its operands, because it does not write to them. Appending one character uses += as well. Use + for a fixed phrase and += for a growing buffer.`,
    ],
    points: [
      `operator+ returns a new string and leaves both operands unchanged.`,
      `+= and append modify the left-hand string and may reallocate.`,
      `A loop of a = a + piece copies the growing text on each iteration. += avoids that extra copy.`,
      `reserve(n) prepares capacity so a series of appends can avoid repeated allocation.`,
    ],
    modern: `Repeated a = a + piece copies the growing string; Append with += or append, and call reserve when you know the final size. C++20 std::format builds one string from pieces when you need formatting rather than a plain concatenation.`,
    code: `
#include <iostream>
#include <string>

int main() {
    std::string a = "hot";
    std::string b = "dog";
    std::string joined = a + " " + b;
    std::cout << "joined=" << joined << std::endl;
    std::cout << "a_still=" << a << std::endl;
    std::cout << "b_still=" << b << std::endl;

    a += b;
    std::cout << "a_appended=" << a << std::endl;

    std::string line;
    line.reserve(16);
    line += "red";
    line.append(" ");
    line.append("blue");
    line += '!';
    std::cout << "line=" << line << std::endl;
    std::cout << "line_size=" << line.size() << std::endl;

    std::string slow = "x";
    std::string piece = "y";
    slow = slow + piece;
    std::cout << "slow=" << slow << std::endl;

    std::string many;
    many.reserve(4);
    for (int i = 0; i < 4; ++i) {
        many += static_cast<char>('0' + i);
    }
    std::cout << "many=" << many << std::endl;

    return 0;
}
`,
    check: {
      q: `What does auto c = a + b; do to a std::string a?`,
      choices: [
        `It leaves a unchanged and stores a new string in c.`,
        `It appends b onto a and also stores that result in c.`,
        `It swaps a and b.`,
        `It is ill-formed, because operator+ requires +=.`,
      ],
      answer: 0,
      why: `operator+ is a pure function of its operands. It allocates a new string and does not write through a or b. += is the operation that modifies the left operand.`,
    },
  },
  cpp_string_comparison: {
    lede: `std::string compares characters, not addresses; == is true when the sizes match and every corresponding char matches. < is lexicographical order, the same idea as dictionary order on unsigned char values.`,
    paragraphs: [
      `Two strings with the same characters compare equal even when they do not share a buffer. Comparing a string with a string literal is legal; the literal is compared as text. The operators are ==, !=, <, <=, >, and >=. compare() returns a negative value, zero, or a positive value. Only the sign is part of the contract. Do not depend on the magnitude being -1 or 1.`,
      `Order uses the first mismatched character, compared as unsigned char. If one string is a prefix of the other, the shorter one is less, so app is less than apple. apple is less than apricot because p comes before r. Do not call strcmp on a std::string except through c_str(), and remember c_str() hides everything past an embedded zero. The relational operators see the full size().`,
    ],
    points: [
      `== compares size and characters, not pointer identity.`,
      `compare() returns a negative value, zero, or a positive value. Only the sign is meaningful.`,
      `If one string is a prefix of the other, the shorter string compares less.`,
      `The first mismatched character decides order. char values are compared as unsigned char.`,
    ],
    modern: `Use == and < on std::string; C++20 also provides operator<=> with the same character ordering. Do not call strcmp on c_str() unless you intentionally dropped to a C API, and remember an embedded zero makes that C view shorter than size().`,
    code: `
#include <iostream>
#include <string>

int main() {
    std::string left = "apple";
    std::string right = "apricot";
    std::string again = "apple";
    std::cout << "eq_same_text=" << (left == again) << std::endl;
    std::cout << "eq_literal=" << (left == "apple") << std::endl;
    std::cout << "different=" << (left == right) << std::endl;
    std::cout << "apple_lt_apricot=" << (left < right) << std::endl;

    int cmp = left.compare(right);
    std::cout << "compare_negative=" << (cmp < 0) << std::endl;
    std::cout << "compare_zero=" << (left.compare(again) == 0) << std::endl;

    std::string short_word = "app";
    std::cout << "prefix_lt=" << (short_word < left) << std::endl;
    std::cout << "longer_gt=" << (left > short_word) << std::endl;

    std::string empty;
    std::cout << "empty_lt=" << (empty < left) << std::endl;
    std::cout << "ne=" << (left != right) << std::endl;

    return 0;
}
`,
    check: {
      q: `Two std::string objects hold the characters apple in different buffers. What does == report?`,
      choices: [
        `false, because the buffers have different addresses.`,
        `true, because equality compares size and characters.`,
        `true only if the strings were copied from the same literal.`,
        `It is ill-formed. Use strcmp on c_str() instead.`,
      ],
      answer: 1,
      why: `std::string::operator== walks the characters. Distinct allocations with the same contents compare equal. Address identity is not the test.`,
    },
  },
  cpp_functions: {
    lede: `A function has a name, a parameter list, a return type, and a body; A call passes arguments, runs the body, and uses the returned value. The definition must be visible, or a declaration must appear, before the call.`,
    paragraphs: [
      `Parameters are local variables initialized from the arguments. Passing an int by value copies the number, so assignments to the parameter do not change the caller's variable. Passing a large object by const reference, const T&, lets the function read it without that copy and without permission to modify the caller's object. Pass a non-const reference only when the function's job is to write through that name. Return a value for the result. Do not use an out-parameter for a single result just because older interfaces did.`,
      `A function defined above its call needs no extra declaration in that file. A function used from another file needs a declaration, usually in a header. Mark a function [[nodiscard]] when ignoring the result is a bug; the compiler can warn on a discarded call. Prefer a function that returns a value over one that both computes and prints. The caller can print, and a test can read the value.`,
    ],
    points: [
      `A parameter passed by value is a copy. Changing it does not change the caller's object.`,
      `const T& reads a large object without copying it. T& is for a function that must modify the argument.`,
      `A function must be declared before it is called. The definition is a declaration.`,
      `[[nodiscard]] asks the compiler to warn when the caller ignores the return value.`,
    ],
    modern: `Pass cheap built-in types by value and larger objects by const reference; Mark functions [[nodiscard]] when dropping the result is a mistake. C++20 does not require a separate prototype in the same file when the definition appears before the call; a header declaration is still how other files see it.`,
    code: `
#include <iostream>
#include <string>

int square(int n) {
    n = n * n;
    return n;
}

int length_of(const std::string& text) {
    return static_cast<int>(text.size());
}

[[nodiscard]] int double_of(int n) {
    return n * 2;
}

int main() {
    int value = 6;
    int squared = square(value);
    std::cout << "squared=" << squared << std::endl;
    std::cout << "value_unchanged=" << value << std::endl;

    std::string word = "widget";
    std::cout << "length=" << length_of(word) << std::endl;
    std::cout << "word_still=" << word << std::endl;

    int doubled = double_of(11);
    std::cout << "doubled=" << doubled << std::endl;

    int raw = 4;
    std::cout << "square_raw=" << square(raw) << std::endl;
    std::cout << "raw_still=" << raw << std::endl;

    return 0;
}
`,
    check: {
      q: `Which parameter declaration copies the argument into the function?`,
      choices: [
        `const std::string& text`,
        `std::string& text`,
        `int n, passed by value`,
        `int&& n, an rvalue reference`,
      ],
      answer: 2,
      why: `A by-value parameter is initialized from a copy (or a move). A reference parameter names the caller's object and does not copy it.`,
    },
  },
  cpp_multiple_function_parameters: {
    lede: `A function may take several parameters; Arguments are matched by position: the first argument initializes the first parameter, the second initializes the second, and so on. The names in the call do not matter.`,
    paragraphs: [
      `Each parameter is a separate local. A function of two ints does not accept swapped arguments just because both are coordinates. sub(9, 4) and sub(4, 9) differ. Too few arguments, too many, or a type that cannot convert make the call ill-formed. There are no keyword arguments. Default arguments fill only a trailing suffix. They do not let you omit an earlier parameter and still pass a later one.`,
      `Pass ints by value and large objects by const reference. Since C++17, each argument expression is sequenced before the next, left to right. Older teaching said the order was unspecified. That is out of date for C++20, and side effects inside argument lists are still hard to read. Compute the values in separate statements, then pass the names. The call stays obvious without depending on the sequencing rule.`,
    ],
    points: [
      `Arguments bind by position. Swapping them changes the call even if the parameter names would still make sense.`,
      `The number of arguments must match the parameters, after default arguments are filled in.`,
      `You cannot skip a middle argument. Defaults apply only to a trailing suffix.`,
      `Since C++17, argument expressions are sequenced left to right. Do not rely on side effects inside them anyway.`,
    ],
    modern: `Since C++17, and therefore in C++20, each function argument is sequenced before the next argument; Teaching that the order is unspecified is out of date. Still compute side effects in their own statements before the call, so the reader does not have to recall the sequencing rule.`,
    code: `
#include <iostream>
#include <string>

int subtract(int left, int right) {
    return left - right;
}

int clamp_sum(int a, int b, int limit) {
    int total = a + b;
    if (total > limit) {
        return limit;
    }
    if (total < 0) {
        return 0;
    }
    return total;
}

void label(const std::string& name, int n) {
    std::cout << "name=" << name << " n=" << n << std::endl;
}

int main() {
    std::cout << "sub_9_4=" << subtract(9, 4) << std::endl;
    std::cout << "sub_4_9=" << subtract(4, 9) << std::endl;
    std::cout << "sum_under=" << clamp_sum(1, 2, 7) << std::endl;
    std::cout << "sum_capped=" << clamp_sum(4, 5, 7) << std::endl;
    std::cout << "sum_neg=" << clamp_sum(-8, 1, 7) << std::endl;

    int first = 3;
    int second = 8;
    label("pair", first + second);
    std::cout << "first_still=" << first << std::endl;
    std::cout << "second_still=" << second << std::endl;

    return 0;
}
`,
    check: {
      q: `What is the result of subtract(9, 4) if subtract returns left - right?`,
      choices: [
        `5, because the first argument initializes left and the second initializes right.`,
        `5, because the larger argument is always subtracted from the smaller one.`,
        `-5, because arguments are matched by name rather than position.`,
        `The call is ill-formed unless the arguments are named left and right.`,
      ],
      answer: 0,
      why: `Parameters are positional. 9 initializes left and 4 initializes right, so the difference is 5. The parameter names are not keywords at the call.`,
    },
  },
  cpp_recursion: {
    lede: `A function is recursive when its body calls the same function; Each call has its own parameters and local variables. One of the calls must be a base case that does not call again, or the stack grows until it overflows.`,
    paragraphs: [
      `The base case is the input whose answer is known without another call. For a sum from 1 to n, n <= 0 returns 0, and otherwise the function returns n + sum_to(n - 1). sum_to(4) waits on sum_to(3), then on 2, 1, and 0. The additions happen on the way back and the total is 10. Locals of a waiting call stay on the stack. They are not shared with the deeper call.`,
      `C++ does not require a tail call to become a jump. A recursion whose depth follows a large input can exhaust the stack even when a loop would be fine. Use a loop for a linear reduction such as scanning an array. Recursion fits a tree, where each call handles one node and the depth is the height, which you can bound. A missing base case is not reliably a compile error. The calls continue until the stack is gone.`,
    ],
    points: [
      `Each recursive call gets its own parameters and locals. The caller waits until the callee returns.`,
      `A base case returns without calling the function again. Without one, the recursion does not stop.`,
      `C++ does not guarantee tail-call elimination. Depth that tracks the input can overflow the stack.`,
      `A loop is the better tool for a linear reduction. Recursion fits a tree whose height is bounded.`,
    ],
    modern: `C++ does not promise to optimize a tail call, including in C++20; Use a loop when the depth would follow the input size; Recursion is appropriate for a tree with a bounded height. std::ranges algorithms cover many numeric walks that older code wrote as recursive functions.`,
    code: `
#include <iostream>

int sum_to(int n) {
    if (n <= 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}

int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}

int main() {
    std::cout << "sum0=" << sum_to(0) << std::endl;
    std::cout << "sum4=" << sum_to(4) << std::endl;
    std::cout << "sum1=" << sum_to(1) << std::endl;
    std::cout << "fact1=" << factorial(1) << std::endl;
    std::cout << "fact5=" << factorial(5) << std::endl;
    std::cout << "fact0=" << factorial(0) << std::endl;

    int mirror = sum_to(3);
    std::cout << "sum3=" << mirror << std::endl;
    std::cout << "fact3=" << factorial(3) << std::endl;

    return 0;
}
`,
    check: {
      q: `What happens to a recursive function that has no base case?`,
      choices: [
        `It keeps calling until the stack is exhausted. That is not reliably diagnosed at compile time.`,
        `The compiler always rejects it, because recursion requires a base case in the type system.`,
        `It returns 0 as soon as the stack would grow.`,
        `C++20 rewrites it into a loop automatically.`,
      ],
      answer: 0,
      why: `A missing base case is ordinary control flow, not a type error. Calls continue until the implementation runs out of stack.`,
    },
  },
  cpp_function_overloading: {
    lede: `Overloading means two functions share a name and differ in their parameter lists; The call's argument types pick the function. The return type is not part of the signature used for overloading.`,
    paragraphs: [
      `combine(int, int) and combine(double, double) are different functions. A call with two ints selects the int overload. A call with two doubles selects the double overload. A third overload combine(int, int, int) is chosen when three ints are passed. The compiler ranks candidates: an exact match beats a promotion, which beats a standard conversion. If two candidates are equally good, the call is ambiguous and ill-formed. That includes a pair of overloads made ambiguous by default arguments that let one call match both.`,
      `You cannot overload on the return type alone. int id() and double id() with the same parameters are a redefinition, not an overload, and the program is ill-formed. The caller does not always use the return value, so the language refuses to pick a function from it. Names in a derived class hide base overloads rather than adding to the overload set, which matters once inheritance is in play. Keep overloads for the same operation on different argument shapes, not for unrelated work that happens to share a verb.`,
    ],
    points: [
      `Overloaded functions share a name and differ in the number or types of parameters.`,
      `Return type alone cannot distinguish two functions. Calls are resolved from the arguments.`,
      `Exact matches rank above promotions, which rank above standard conversions. Ties are ill-formed.`,
      `Default arguments can make two overloads ambiguous for the same call.`,
    ],
    modern: `Overload resolution, not the return type, picks the function, and an ambiguous call is ill-formed. C++20 concepts can constrain an overload so a bad argument fails earlier, but two functions with the same parameter types are still a redefinition even if their return types differ.`,
    code: `
#include <iostream>

int combine(int a, int b) {
    return a + b;
}

double combine(double a, double b) {
    return a + b;
}

int combine(int a, int b, int c) {
    return a + b + c;
}

int main() {
    std::cout << "ints=" << combine(2, 5) << std::endl;
    std::cout << "doubles=" << combine(1.5, 2.5) << std::endl;
    std::cout << "three=" << combine(1, 2, 3) << std::endl;

    int n = combine(10, 1);
    double d = combine(0.5, 0.5);
    std::cout << "n=" << n << std::endl;
    std::cout << "d=" << d << std::endl;

    int mixed_prefers_int = combine(4, 1);
    std::cout << "again=" << mixed_prefers_int << std::endl;
    std::cout << "triple=" << combine(3, 3, 3) << std::endl;

    return 0;
}
`,
    check: {
      q: `Which pair is a valid overload set?`,
      choices: [
        `int f() and double f(), because the return types differ.`,
        `int f(int) and int f(int), because repeating a declaration overloads it.`,
        `int f(int) and double f(double), because the parameter types differ.`,
        `int f(int) and int f(const int), because const on a by-value parameter changes the signature.`,
      ],
      answer: 2,
      why: `Overload resolution looks at parameters. Different parameter types are different functions. Return type alone does not overload, and top-level const on a by-value parameter is not part of the signature.`,
    },
  },
  cpp_function_overriding: {
    lede: `Overriding replaces a virtual function in a derived class; The derived function must match the base signature; A call through a base reference or pointer then runs the derived function. A non-virtual function with the same name only hides the base function.`,
    paragraphs: [
      `The base function must be virtual, and the derived function should match its signature and be marked override. A call on a derived object uses the derived body either way. Through a base pointer, a virtual function uses the dynamic type, so the override runs. A non-virtual function uses the static type of the pointer. The derived version then only hides the name for calls that start on the derived type.`,
      `override turns a signature mismatch into a compile error. Forget const on the derived function and, without override, you get a new function that hides the base instead of overriding it. Copying a derived object into a base slices off the derived part, so a virtual call on that copy uses the base. A base reference bound to the derived object does not slice. Delete through a base pointer only if the destructor is virtual.`,
    ],
    points: [
      `Only a virtual function can be overridden. A non-virtual same-named function hides the base function.`,
      `override makes a signature mismatch a compile error instead of a silent new function.`,
      `A base pointer or reference uses the dynamic type for a virtual call.`,
      `Copying a derived object into a base object slices it. Virtual calls on that copy use the base function.`,
    ],
    modern: `A derived function overrides only a virtual function with a compatible signature; Write override so a missing const is a compile error rather than a function that hides the base. Without virtual, a base pointer calls the base version even when the object is derived.`,
    code: `
#include <iostream>

class Base {
public:
    virtual int id() const {
        return 1;
    }
    int tag() const {
        return 10;
    }
    virtual ~Base() = default;
};

class Derived : public Base {
public:
    int id() const override {
        return 2;
    }
    int tag() const {
        return 20;
    }
};

int main() {
    Derived derived;
    Base& as_base = derived;
    Base* ptr = &derived;
    Base plain;

    std::cout << "direct_id=" << derived.id() << std::endl;
    std::cout << "ref_id=" << as_base.id() << std::endl;
    std::cout << "ptr_id=" << ptr->id() << std::endl;
    std::cout << "plain_id=" << plain.id() << std::endl;

    std::cout << "direct_tag=" << derived.tag() << std::endl;
    std::cout << "ref_tag=" << as_base.tag() << std::endl;

    Base sliced = derived;
    std::cout << "sliced_id=" << sliced.id() << std::endl;

    return 0;
}
`,
    check: {
      q: `A base function is not virtual. A derived class declares a function with the same name and signature. A base reference bound to a derived object calls which function?`,
      choices: [
        `The derived function, because the names match.`,
        `The base function, because a non-virtual call uses the static type.`,
        `Neither. The program is ill-formed unless the base function is virtual.`,
        `The derived function if the reference was initialized with override.`,
      ],
      answer: 1,
      why: `Without virtual there is no override. The derived function hides the base name only for calls that start from the derived type. A base reference uses the base function.`,
    },
  },
  cpp_default_arguments: {
    lede: `A default argument lets a call omit a trailing parameter; The missing argument is replaced by the default at the call site. Defaults must be on a trailing suffix of the parameter list, and they are not part of the function type.`,
    paragraphs: [
      `volume(int w, int h, int depth = 1) may be called as volume(3, 4), which uses depth 1, or as volume(3, 4, 2), which passes 2. You cannot write a default for h and then a parameter after it with no default. The compiler fills defaults from the right and would not know which argument you meant to skip. A default belongs on the declaration the caller sees. If you also put it on the out-of-line definition, the program is ill-formed. The definition repeats the parameter list without the defaults.`,
      `Defaults are filled in by the caller, so changing one means recompiling every call. They are not part of the function type. A function pointer does not carry them, and the caller through that pointer must pass every argument. Prefer another overload when the short call means something different. Defaults also make overload sets ambiguous when one call matches both a short function and a longer one with defaults filled in.`,
    ],
    points: [
      `Only trailing parameters may have defaults. A middle parameter cannot be defaulted while a later one is not.`,
      `A call may omit a suffix of the parameter list. It cannot omit an earlier argument and pass a later one.`,
      `Put the default on the declaration the caller includes, not again on the out-of-line definition.`,
      `Default arguments are not part of the function type, so a function pointer does not carry them.`,
    ],
    modern: `Default arguments belong on the declaration the caller sees, not repeated on the out-of-line definition; They are not part of the function type, so a function pointer cannot carry them. Prefer another overload when the short call means a different operation rather than a filled-in suffix.`,
    code: `
#include <iostream>

int volume(int w, int h, int depth = 1);

int volume(int w, int h, int depth) {
    return w * h * depth;
}

int main() {
    std::cout << "flat=" << volume(3, 4) << std::endl;
    std::cout << "box=" << volume(3, 4, 2) << std::endl;
    std::cout << "unit=" << volume(5, 5, 1) << std::endl;

    int wide = volume(2, 6);
    int deep = volume(2, 6, 3);
    std::cout << "wide=" << wide << std::endl;
    std::cout << "deep=" << deep << std::endl;

    int edge = volume(1, 1);
    std::cout << "edge=" << edge << std::endl;
    std::cout << "explicit=" << volume(1, 1, 8) << std::endl;
    std::cout << "product_check=" << (volume(3, 4) == 12) << std::endl;

    return 0;
}
`,
    check: {
      q: `Which declaration correctly uses a default argument?`,
      choices: [
        `int f(int a = 1, int b), because defaults may appear anywhere.`,
        `int f(int a, int b = 1), because defaults form a trailing suffix.`,
        `int f(int a = 1, int b = 2) on both the declaration and a separate definition.`,
        `A function-pointer type that stores the default so callers of the pointer can omit it.`,
      ],
      answer: 1,
      why: `Defaults must trail. They are written on the declaration the caller sees, not repeated on the definition, and they are not part of a function-pointer type.`,
    },
  },
  cpp_arrays: {
    lede: `A built-in array is a contiguous block of elements with a fixed length that is part of the type; The first index is 0. The array does not store its length at runtime, and it does not check indexes.`,
    paragraphs: [
      `int scores[4] = {70, 80, 90, 100}; creates four ints. scores[0] is the first element and scores[3] is the last. An index outside that range is undefined behavior; there is no exception. A short brace list value-initializes the rest, so a numeric element you omit becomes 0. Built-in arrays are not assignable. Copy element by element, or use a type that defines assignment.`,
      `While the name still has array type, sizeof scores / sizeof scores[0] is the element count. Pass the array to an int* parameter and that sizeof becomes the pointer width. A range-for in the declaring scope still sees the bound. Prefer that, or an index that stops at the real length, over a copied magic number. The built-in array is a low-level block. It is a weak function parameter because the bound is so easy to lose.`,
    ],
    points: [
      `A built-in array has a fixed length, indexes start at 0, and out-of-range access is undefined.`,
      `A short brace initializer value-initializes the remaining elements, which zeros numeric elements.`,
      `Arrays are not assignable. sizeof array / sizeof array[0] is the length only while the type is still an array.`,
      `Passing the array to a pointer parameter drops the bound. The callee no longer knows the length.`,
    ],
    modern: `A built-in array does not know its length once it decays to a pointer. Prefer std::array when the length is fixed and std::vector when it grows; both keep the length with the data.`,
    code: `
#include <iostream>

int main() {
    int scores[4] = {70, 80, 90, 100};
    std::cout << "first=" << scores[0] << std::endl;
    std::cout << "last=" << scores[3] << std::endl;

    int length = static_cast<int>(sizeof scores / sizeof scores[0]);
    std::cout << "length=" << length << std::endl;

    int sum = 0;
    for (int i = 0; i < length; ++i) {
        sum += scores[i];
    }
    std::cout << "sum=" << sum << std::endl;

    scores[1] = 81;
    std::cout << "updated=" << scores[1] << std::endl;

    int partial[3] = {1};
    std::cout << "partial0=" << partial[0] << std::endl;
    std::cout << "partial2=" << partial[2] << std::endl;

    int zeros[3] = {};
    std::cout << "zeroed=" << zeros[0] << std::endl;
    std::cout << "zeroed_last=" << zeros[2] << std::endl;

    return 0;
}
`,
    check: {
      q: `int values[3] = {1, 2}; what is values[2]?`,
      choices: [
        `Unspecified, because omitted elements are left uninitialized.`,
        `0, because omitted elements of a brace initializer are value-initialized.`,
        `2, because the last written value is repeated.`,
        `The declaration is ill-formed, because the brace list must name every element.`,
      ],
      answer: 1,
      why: `A shorter brace list value-initializes the rest. For int, value-initialization sets the element to 0.`,
    },
  },
  cpp_multi_dimensional_arrays: {
    lede: `A multidimensional built-in array is an array of arrays; int grid[2][3] is two arrays of three ints, laid out contiguously in row-major order. It is not an array of pointers.`,
    paragraphs: [
      `grid[r][c] names the element in row r and column c, and both indexes start at 0. With three columns, the element grid[1][2] sits at flat index 1 * 3 + 2, which is 5, counting from the first element. The first index selects the inner array, and the second selects an int inside it. The declaration int grid[2][3] must name the inner bound. A brace initializer uses nested braces, one group per row. A short inner list value-initializes the missing ints, just as a one-dimensional initializer does.`,
      `The rows occupy one contiguous block. Compute r * columns + c when you want the flat index; do not subtract pointers across the inner arrays to prove it. Passing grid to a function decays the outer array. The parameter type is a pointer to an array of three ints, int (*row)[3], not int**. An int** is a pointer to a pointer, often one allocation per row. Those layouts are not interchangeable.`,
    ],
    points: [
      `int a[2][3] is an array of two arrays of three ints, not an array of int*.`,
      `In row-major order, a[r][c] corresponds to flat index r * columns + c.`,
      `The inner bound is part of the type. A function parameter sees int (*)[3] after the outer array decays.`,
      `int** is a different structure: each row can be a separate allocation. A true 2D array is one block.`,
    ],
    modern: `A built-in multidimensional array still decays and still does not store its bounds; Prefer std::array<std::array<int, 3>, 2> when both sizes are fixed, or a std::vector with an explicit row stride when the size is dynamic. std::mdspan is C++23, not C++20.`,
    code: `
#include <iostream>

int main() {
    int grid[2][3] = {
        {1, 2, 3},
        {4, 5, 6},
    };
    std::cout << "cell_0_0=" << grid[0][0] << std::endl;
    std::cout << "cell_1_2=" << grid[1][2] << std::endl;

    int rows = 2;
    int cols = 3;
    int flat_index = 1 * cols + 2;
    std::cout << "flat_index=" << flat_index << std::endl;
    std::cout << "matches=" << (grid[1][2] == 6) << std::endl;

    int sum = 0;
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) {
            sum += grid[r][c];
        }
    }
    std::cout << "sum=" << sum << std::endl;

    int partial[2][3] = {{8}, {9, 1}};
    std::cout << "partial_0_2=" << partial[0][2] << std::endl;
    std::cout << "partial_1_1=" << partial[1][1] << std::endl;

    std::cout << "row0_first=" << grid[0][0] << std::endl;
    std::cout << "row1_first=" << grid[1][0] << std::endl;

    return 0;
}
`,
    check: {
      q: `In a row-major int grid[2][3], which flat index holds grid[1][2], counting from 0?`,
      choices: [
        `1, because only the row index matters.`,
        `2, because only the column index matters.`,
        `5, because the index is row * 3 + column.`,
        `6, because the array has six elements and the last one is numbered 6.`,
      ],
      answer: 2,
      why: `Row-major layout stores row 0 as elements 0, 1, 2 and row 1 as elements 3, 4, 5. Column 2 of row 1 is index 5.`,
    },
  },
  cpp_pointer_to_an_array: {
    lede: `Parentheses decide the type; int (*p)[3] is a pointer to an array of three ints; int *p[3] is an array of three pointers to int. Adding one to the first pointer moves past a whole row.`,
    paragraphs: [
      `Given int table[2][3], the name table decays to a pointer to its first row, type int[3]. int (*row)[3] = table; matches that decay. *row is the first row, and (*row)[1] is its second element. row + 1 points at the next row, three ints later. A plain int* at the first element moves one int at a time. Both can name the same cells. Only the pointer-to-array type remembers the row width.`,
      `The parentheses in int (*p)[3] are required. Without them, int *p[3] is an array of three pointers, because brackets bind tighter than *. That array stores addresses. You assign p[i] = &some_int and read it with *p[i]. A function parameter written int[][3] is another spelling of a pointer to int[3]. Passing the table as int** does not compile without a cast, and that cast would misdescribe the layout.`,
    ],
    points: [
      `int (*p)[3] points at an array of three ints. int *p[3] is an array of three int pointers.`,
      `Adding 1 to a pointer to int[3] advances by three ints, one whole row.`,
      `(*row)[c] indexes inside the row. *(element + 1) on an int* advances by one int.`,
      `A 2D array decays to a pointer to its first row, not to int**.`,
    ],
    modern: `The parentheses are the whole distinction, and a built-in array still will not carry its length into a callee. Prefer std::array for a fixed row and std::vector for a runtime length, and pass those by reference so the bound is not a separate mystery.`,
    code: `
#include <iostream>

int main() {
    int table[2][3] = {
        {1, 2, 3},
        {4, 5, 6},
    };
    int (*row)[3] = table;
    std::cout << "row0_col1=" << (*row)[1] << std::endl;
    std::cout << "row1_col0=" << (*(row + 1))[0] << std::endl;
    std::cout << "row1_col2=" << (*(row + 1))[2] << std::endl;

    int* element = &table[0][0];
    std::cout << "element_next=" << *(element + 1) << std::endl;
    std::cout << "element_plus2=" << *(element + 2) << std::endl;

    int a = 10;
    int b = 20;
    int c = 30;
    int* many[3] = {&a, &b, &c};
    std::cout << "array_of_ptr=" << *many[1] << std::endl;
    std::cout << "third=" << *many[2] << std::endl;

    int (*same)[3] = &table[1];
    std::cout << "direct_row=" << (*same)[0] << std::endl;
    std::cout << "direct_last=" << (*same)[2] << std::endl;

    return 0;
}
`,
    check: {
      q: `Adding 1 to a pointer of type int (*)[3] advances the address by how many ints?`,
      choices: [
        `1 int, the same as adding 1 to an int*.`,
        `0 ints, because the array bound blocks arithmetic.`,
        `4 ints, because every pointer steps by a machine word.`,
        `3 ints, the size of the array type it points at.`,
      ],
      answer: 3,
      why: `Pointer arithmetic scales by the pointed-to type. The pointed-to type is an array of three ints, so one step skips one row.`,
    },
  },
  cpp_passing_arrays_to_functions: {
    lede: `A parameter declared as an array is adjusted to a pointer; void f(int a[4]) is the same as void f(int* a), and the 4 is ignored; The length does not arrive with the pointer. Pass the length yourself, or take a reference to an array so the bound is part of the type.`,
    paragraphs: [
      `Inside a pointer parameter, sizeof reports the pointer width, not the array width. The function needs a second argument: the count, computed while the array type was still visible. A wrong count walks off the end, which is undefined. const int* is the parameter for a read. A non-const int* is how the function writes elements of the caller. The pointer is copied; the ints are not.`,
      `A reference to an array keeps the bound. template <int N> int sum(const int (&data)[N]) deduces N, and N is a compile-time constant. The argument must be a real array; a pointer will not match. That is stricter than a decayed pointer. C++20 std::span<const int> is the other parameter: one object holding the pointer and the length. The sample runs both forms on the same scores.`,
    ],
    points: [
      `void f(int a[4]) adjusts a to int*. The written bound 4 is not enforced and is not passed.`,
      `sizeof on that parameter is the size of a pointer, not 4 * sizeof(int).`,
      `A template parameter const int (&)[N] deduces N and does not decay.`,
      `The caller of a pointer parameter must pass the length separately. The pointer does not remember it.`,
    ],
    modern: `A built-in array parameter throws the length away; Prefer std::array or std::vector, passed by const reference, when you own the data. In C++20, std::span<const int> is the parameter type for a view of a contiguous run whose length must travel with the pointer.`,
    code: `
#include <iostream>

int sum_ptr(const int* data, int n) {
    int total = 0;
    for (int i = 0; i < n; ++i) {
        total += data[i];
    }
    return total;
}

void report_decay(int data[4]) {
    std::cout << "decayed_to_pointer="
              << (sizeof(data) == sizeof(int*)) << std::endl;
}

template <int N>
int sum_ref(const int (&data)[N]) {
    int total = 0;
    for (int i = 0; i < N; ++i) {
        total += data[i];
    }
    return total;
}

int main() {
    int scores[4] = {3, 5, 7, 9};
    std::cout << "ptr_sum=" << sum_ptr(scores, 4) << std::endl;
    std::cout << "ref_sum=" << sum_ref(scores) << std::endl;
    report_decay(scores);

    int pair[2] = {8, 1};
    std::cout << "pair_sum=" << sum_ref(pair) << std::endl;
    std::cout << "pair_ptr=" << sum_ptr(pair, 2) << std::endl;

    scores[0] = 4;
    std::cout << "after_write=" << sum_ptr(scores, 4) << std::endl;
    std::cout << "caller_sees=" << scores[0] << std::endl;

    return 0;
}
`,
    check: {
      q: `Inside void f(int a[4]), what is sizeof(a) comparing against sizeof(int*)?`,
      choices: [
        `They are equal, because the parameter has been adjusted to a pointer.`,
        `sizeof(a) is 4 * sizeof(int), because the bound is part of the parameter type.`,
        `sizeof(a) is 4, because the bracket value is the size.`,
        `The function is ill-formed. An array parameter must be a reference.`,
      ],
      answer: 0,
      why: `An array parameter is adjusted to a pointer before the body is compiled. The 4 is discarded, so sizeof(a) is the pointer size.`,
    },
  },
};
