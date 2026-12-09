import type { LessonBody } from "./types";

export const part7: Record<string, LessonBody> = {
  passing_parameters_by_references: {
    lede: `A reference parameter is another name for the caller's object. The function can read and write that object, and no pointer syntax appears at the call.`,
    paragraphs: [
      `Declare the parameter as T&. The call still looks like an ordinary call: swap(left, right) passes the objects themselves, not copies and not addresses written with &. Inside the function, the names are aliases. An assignment to the parameter assigns to the caller's object. A reference parameter must be bound to an lvalue. A temporary, such as a literal or the result of an addition, will not bind to a non-const T&.`,
      `Use a reference when the function's job is to modify an existing object, or when copying the argument would be expensive. Use const T& when the function only reads and should accept both lvalues and temporaries. Prefer a reference over a pointer when null is not a meaningful input. A pointer parameter says "this might be absent"; a reference parameter says "this object is here."`,
    ],
    points: [
      `T& is an alias for the argument, not a copy.`,
      `The call site does not use & or *.`,
      `A non-const reference will not bind to a temporary.`,
      `const T& is the usual way to read a large object.`,
    ],
    modern: `Pass a sink that the function will store as T (by value) and std::move from it, or as T&& only in a template that forwards. Do not write a non-const reference just to avoid a cheap copy of an int.`,
    code: `#include <iostream>
#include <string>

void retitle(std::string& name, const std::string& prefix) {
    name = prefix + name;
}

int main() {
    std::string card = "ace";
    retitle(card, "red ");
    std::cout << "card: " << card << std::endl;
    return 0;
}
`,
    check: {
      q: `What does a non-const reference parameter bind to?`,
      choices: [
        `A copy of the argument stored inside the function`,
        `The caller's object, so writes show up outside`,
        `Only a temporary, such as a string literal`,
        `A null pointer when the caller passes nothing`,
      ],
      answer: 1,
      why: `A reference parameter is another name for the argument. Assigning to it assigns to the caller's object.`,
    },
  },

  returning_values_by_reference: {
    lede: `A function may return a reference to an object that outlives the call. The caller can then use that result on the left of an assignment.`,
    paragraphs: [
      `The return type T& means "the result is a name for some existing object," not a copy. The object must still be alive after the function returns. A reference to a parameter is safe when that parameter itself refers to the caller's object. A reference to a member is safe for the lifetime of the object. A reference to a local variable is not safe: the local is destroyed on return, and the caller holds a dangling reference. Reading or writing it is undefined behavior.`,
      `Returning a reference is how operator[] and containers hand back an element you are allowed to change. It is also how a chain of assignments works when operator= returns *this. If the function is computing a new value, return by value instead. Copy elision makes that cheap, and the caller receives an object it owns.`,
    ],
    points: [
      `T& as a return type names an existing object.`,
      `Never return a reference to a local variable.`,
      `A reference into the caller's container stays valid with the container.`,
      `Return by value when the function creates a new object.`,
    ],
    modern: `Return by value for new objects. Return a reference only into something the caller already owns, and mark a read-only access const T&.`,
    code: `#include <iostream>
#include <vector>

int& at(std::vector<int>& values, int index) {
    return values[static_cast<std::size_t>(index)];
}

int main() {
    std::vector<int> ranks{2, 4, 8};
    at(ranks, 1) = 40;
    std::cout << "middle: " << ranks[1] << std::endl;
    std::cout << "sum: " << ranks[0] + ranks[1] + ranks[2] << std::endl;
    return 0;
}
`,
    check: {
      q: `Which return is safe?`,
      choices: [
        `A reference to a local int created inside the function`,
        `A reference to an element of a vector the caller passed in`,
        `A reference to a temporary built with a + expression`,
        `A reference to a parameter that was taken by value`,
      ],
      answer: 1,
      why: `The vector element lives with the caller's container. A local, a temporary, or a by-value parameter dies when the function returns.`,
    },
  },

  cpp_increment_decrement_operators: {
    lede: `++ adds one and -- subtracts one. The prefix form updates first and yields the new value. The postfix form yields the old value, then updates.`,
    paragraphs: [
      `++n and n++ both leave n one greater than it was. The difference shows up only when the operator is used inside a larger expression. The prefix operator increments, then the expression uses the new value. The postfix operator uses the current value, then increments. Written as a statement by itself, with the result unused, the two forms do the same store. Prefer prefix when the old value is not needed, especially for iterators, because postfix must remember the previous state.`,
      `The operand must be a modifiable lvalue. You cannot increment a literal or the result of an addition. On a pointer, ++ moves to the next object, not the next byte. On an integer, it adds one. Overflow of a signed integer is undefined behavior, so do not increment a signed value past its maximum just to see it wrap.`,
    ],
    points: [
      `Prefix updates, then yields the new value.`,
      `Postfix yields the old value, then updates.`,
      `As a statement on its own, both forms end at the same value.`,
      `Prefer prefix when you do not need the previous value.`,
    ],
    modern: `In new code, write ++i in for loops and on iterators. Save postfix for the rare expression that truly needs the value from before the update.`,
    code: `#include <iostream>

int main() {
    int prefix = 5;
    int postfix = 5;
    const int from_prefix = ++prefix;
    const int from_postfix = postfix++;
    std::cout << "prefix now: " << prefix << std::endl;
    std::cout << "prefix yielded: " << from_prefix << std::endl;
    std::cout << "postfix now: " << postfix << std::endl;
    std::cout << "postfix yielded: " << from_postfix << std::endl;
    --prefix;
    std::cout << "after decrement: " << prefix << std::endl;
    return 0;
}
`,
    check: {
      q: `If n is 5, what does int x = n++; store in x, and what is n afterward?`,
      choices: [
        `x is 6 and n is 6`,
        `x is 5 and n is 6`,
        `x is 6 and n is 5`,
        `x is 5 and n is 5`,
      ],
      answer: 1,
      why: `Postfix yields the value before the increment. x receives 5, then n becomes 6.`,
    },
  },

  cpp_null_pointers: {
    lede: `A null pointer points at no object. Test it before you dereference it. In modern C++ the null pointer value is nullptr.`,
    paragraphs: [
      `A pointer that does not currently refer to an object should be nullptr. Dereferencing nullptr is undefined behavior. A comparison with nullptr is the test. An integer 0 used to be a null pointer constant, and the macro NULL is typically 0 or 0L, which is why old code writes int* p = NULL. That still compiles, but 0 is also an int, so overload resolution can pick the wrong function. nullptr has its own type, std::nullptr_t, and it converts only to pointer types.`,
      `Do not print a pointer to decide whether it is null. Print the result of the comparison. Do not use a null pointer as a stand-in for a missing number or a missing string. std::optional<int> and an empty std::string say that in the type. A pointer should be null only when "no object" is the actual meaning.`,
    ],
    points: [
      `nullptr means the pointer does not refer to an object.`,
      `Dereferencing a null pointer is undefined behavior.`,
      `Prefer nullptr over NULL or a literal 0.`,
      `Test with == nullptr before any *.`,
    ],
    modern: `Initialize pointer members to nullptr, or better, do not own memory with a raw pointer. std::optional covers a missing value, and std::unique_ptr covers ownership.`,
    code: `#include <iostream>

int main() {
    int* slot = nullptr;
    std::cout << "starts null: " << (slot == nullptr ? "yes" : "no") << std::endl;
    int rank = 12;
    slot = &rank;
    std::cout << "still null: " << (slot == nullptr ? "yes" : "no") << std::endl;
    std::cout << "rank: " << *slot << std::endl;
    slot = nullptr;
    std::cout << "cleared: " << (slot == nullptr ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `What is wrong with int* p = nullptr; followed by std::cout << *p?`,
      choices: [
        `The program prints 0, which is the null value`,
        `Dereferencing a null pointer is undefined behavior`,
        `nullptr converts to the integer 0 and prints that`,
        `The compiler rejects every * on a pointer`,
      ],
      answer: 1,
      why: `A null pointer does not refer to an object. Using * on it is undefined behavior, not a guaranteed zero.`,
    },
  },

  cpp_pointer_arithmatic: {
    lede: `Adding an integer to a pointer moves by that many objects, not that many bytes. Subtracting two pointers into the same array yields a count of objects.`,
    paragraphs: [
      `If p points at an int, p + 1 points at the next int. The compiler scales the addition by sizeof(int). The same rule applies to ++, --, and p - n. Indexing is defined in those terms: p[i] means *(p + i). The arithmetic is valid only inside an array, or one past the last element. A pointer one past the end may be compared and subtracted. It may not be dereferenced. A pointer outside that range, and any arithmetic on a pointer that does not point into an array, is undefined.`,
      `Subtracting two pointers of the same type that point into the same array gives a ptrdiff_t count of elements, not a byte count. Pointers into unrelated objects may not be subtracted. Adding two pointers is not an operation. Integer arithmetic and pointer arithmetic share the + token and nothing else.`,
    ],
    points: [
      `p + 1 advances by one object of the pointed-to type.`,
      `p[i] is *(p + i).`,
      `One past the end is a valid address and an invalid object.`,
      `Pointer subtraction counts elements, and only inside one array.`,
    ],
    modern: `Prefer a range-for, iterators, or std::span over hand-written pointer walks. When you do walk, keep the end pointer and stop before you dereference it.`,
    code: `#include <iostream>

int main() {
    int ranks[]{10, 20, 30, 40};
    int* begin = ranks;
    int* end = ranks + 4;
    int* cursor = begin;
    ++cursor;
    std::cout << "second: " << *cursor << std::endl;
    std::cout << "offset: " << (cursor - begin) << std::endl;
    std::cout << "left: " << (end - cursor) << std::endl;
    std::cout << "last: " << *(end - 1) << std::endl;
    return 0;
}
`,
    check: {
      q: `If p points at the first int of an array, where does p + 2 point?`,
      choices: [
        `Two bytes past p`,
        `Two ints past p`,
        `At p, because pointer addition is ignored`,
        `At a newly allocated int`,
      ],
      answer: 1,
      why: `Pointer arithmetic is scaled by the size of the pointed-to type. p + 2 is the third int.`,
    },
  },

  cpp_pointers_vs_arrays: {
    lede: `An array name converts to a pointer to its first element in most expressions. The array and the pointer are not the same type: only the array still knows its length.`,
    paragraphs: [
      `Given int ranks[4], the name ranks in an expression such as int* p = ranks; becomes a pointer to ranks[0]. After that conversion you can index the pointer or walk it, and p[i] reaches the same element as ranks[i]. The conversion is not a copy of the four ints. It drops the bound. sizeof(ranks) is the whole array. sizeof(p) is the size of one address. A function parameter written as int values[] is adjusted to int* and never receives the array's size.`,
      `The conversion does not happen when the array is the operand of sizeof, when it binds to a reference to an array, or when it initializes a reference. Those are the cases where the length is still visible to the type system. A pointer is also assignable. An array object is not: you cannot make the name ranks refer to some other array.`,
    ],
    points: [
      `The array decays to a pointer to the first element.`,
      `sizeof on the array counts every byte; sizeof on the pointer does not.`,
      `A parameter T[] is rewritten as T*.`,
      `You can reseat a pointer. You cannot reseat an array.`,
    ],
    modern: `Pass std::span<int> or a reference to std::array when the callee needs the length. Do not pass a raw pointer and a separate count unless you are at a C boundary.`,
    code: `#include <iostream>

void report(const int* values, int count) {
    std::cout << "first: " << values[0] << std::endl;
    std::cout << "last: " << values[count - 1] << std::endl;
}

int main() {
    int ranks[]{3, 6, 9};
    int* first = ranks;
    std::cout << "array bytes: " << sizeof(ranks) << std::endl;
    std::cout << "pointer bytes: " << sizeof(first) << std::endl;
    std::cout << "via pointer: " << first[2] << std::endl;
    report(ranks, 3);
    return 0;
}
`,
    check: {
      q: `Why does sizeof on an array parameter not equal the array's size?`,
      choices: [
        `The parameter type has already decayed to a pointer`,
        `sizeof never works on function parameters`,
        `The array is copied onto the heap before the call`,
        `sizeof counts elements, and the parameter has none`,
      ],
      answer: 0,
      why: `A parameter declared as T[] is adjusted to T*. sizeof then measures the pointer.`,
    },
  },

  cpp_array_of_pointers: {
    lede: `An array of pointers stores addresses, not the objects themselves. Each slot can point at a different object, and the pointed-to objects need not sit next to each other.`,
    paragraphs: [
      `int* slots[3] is an array of three pointers to int. The array itself is a normal array: it has a length, it decays to int**, and its elements are addresses. *slots[i] is the int that the i-th pointer refers to. slots[i] is the address. The ints can be separate locals, elements of another array, or heap objects. Changing *slots[i] changes that object. Reseating slots[i] makes that slot refer to a different object and does not move the old one.`,
      `This is different from an array of ints, which stores the values in one contiguous block, and different from a pointer to an array, which is one address for a whole array. An array of pointers is the shape behind many older string tables: a char* table[] of literals. In new code, prefer std::array<std::string, N> or a vector of strings unless you are deliberately holding non-owning views.`,
    ],
    points: [
      `T* slots[N] holds N addresses.`,
      `*slots[i] is the object; slots[i] is the address.`,
      `The objects need not be adjacent.`,
      `Reseating a slot does not move the object it used to name.`,
    ],
    modern: `Store values in a container. If you need non-owning addresses, a std::vector<int*> or std::span makes the count obvious. Do not new each int just to fill a pointer table.`,
    code: `#include <iostream>

int main() {
    int ace = 1;
    int king = 13;
    int queen = 12;
    int* hand[]{&ace, &king, &queen};
    std::cout << "count: " << 3 << std::endl;
    std::cout << "first: " << *hand[0] << std::endl;
    std::cout << "third: " << *hand[2] << std::endl;
    *hand[1] = 10;
    std::cout << "king now: " << king << std::endl;
    hand[0] = &queen;
    std::cout << "reseated first: " << *hand[0] << std::endl;
    return 0;
}
`,
    check: {
      q: `What does int* hand[3] declare?`,
      choices: [
        `One pointer to an array of three ints`,
        `An array of three pointers to int`,
        `An array of three ints`,
        `A function that returns three pointers`,
      ],
      answer: 1,
      why: `The [3] binds to the name. hand is an array, and each element has type int*.`,
    },
  },

  cpp_pointer_to_pointer: {
    lede: `A pointer to a pointer holds the address of another pointer. Two stars reach the object. One star reaches the pointer in the middle.`,
    paragraphs: [
      `int** pp is a pointer to an int*. *pp has type int* and names that inner pointer. **pp has type int and names the int at the end of the chain. You declare the extra level with one more asterisk. This shows up when a function must reseat the caller's pointer: the parameter is int**, and *pp = &something changes which object the caller's pointer refers to. A single int* parameter can change the int, but assigning to the parameter only reseats the function's copy.`,
      `Each extra level is another place to be null and another lifetime to get wrong. An array of pointers decays to a pointer to a pointer, so a parameter int** can also mean "the first slot of an int* array," which is a different idea wearing the same type. Prefer a reference to a pointer, T*&, when the job is reseating, and a span when the job is walking a table.`,
    ],
    points: [
      `int** holds the address of an int*.`,
      `*pp reseats or reads the inner pointer.`,
      `**pp reads the int at the end.`,
      `Use an extra level only when the callee must change the pointer itself.`,
    ],
    modern: `Write void attach(int*& slot, int& object) instead of an int** parameter when you can. The reference-to-pointer cannot be null, and the call site does not take an address of a pointer.`,
    code: `#include <iostream>

void reseat(int** slot, int* next) {
    *slot = next;
}

int main() {
    int low = 2;
    int high = 9;
    int* current = &low;
    int** watch = &current;
    std::cout << "before: " << **watch << std::endl;
    reseat(watch, &high);
    std::cout << "after: " << *current << std::endl;
    std::cout << "same: " << **watch << std::endl;
    return 0;
}
`,
    check: {
      q: `A function takes int** and does *slot = &value. What changes?`,
      choices: [
        `The int that the caller's pointer already referred to`,
        `Which object the caller's pointer refers to`,
        `The type of the caller's pointer`,
        `Nothing, because * on a pointer copies it`,
      ],
      answer: 1,
      why: `*slot is the caller's pointer. Assigning to it reseats that pointer.`,
    },
  },

  cpp_passing_pointers_to_functions: {
    lede: `Passing a pointer copies the address into the parameter. The function can change the object through that address. It cannot reseat the caller's pointer unless you pass a pointer to the pointer.`,
    paragraphs: [
      `The parameter is declared T*. The caller passes &object, or an existing pointer. The address is copied by value. Inside the function, *parameter names the caller's object, so an assignment through it is visible to the caller. Assigning to the parameter itself, parameter = nullptr, only changes the function's copy of the address. The caller's pointer is untouched.`,
      `A pointer parameter also means the argument might be null. Check before you dereference. If null is not part of the contract, take a reference instead. If the function must replace the caller's pointer, take T*& or T**. Own nothing here unless the function's name says it adopts the pointer. A raw pointer argument is a view, not a transfer of delete.`,
    ],
    points: [
      `The address is passed by value.`,
      `*parameter writes the caller's object.`,
      `Assigning to the parameter does not reseat the caller.`,
      `Check for null, or take a reference if null is impossible.`,
    ],
    modern: `Use a reference to modify an object and std::span to modify a sequence. Pass std::unique_ptr by reference only when ownership really moves or is reseated.`,
    code: `#include <iostream>

void raise(int* rank) {
    if (rank == nullptr) {
        return;
    }
    *rank += 1;
}

int main() {
    int rank = 4;
    raise(&rank);
    int* view = &rank;
    raise(view);
    std::cout << "rank: " << rank << std::endl;
    raise(nullptr);
    std::cout << "still: " << rank << std::endl;
    return 0;
}
`,
    check: {
      q: `A function has void clear(int* p) { p = nullptr; }. The caller passes &n. What is true afterward?`,
      choices: [
        `n has been set to 0`,
        `The caller's pointer variable now holds nullptr`,
        `Only the function's copy of the address changed`,
        `The program is ill-formed because &n is not a pointer`,
      ],
      answer: 2,
      why: `The pointer parameter is a copy of the address. Assigning to p reseats that copy, not the caller and not n.`,
    },
  },

  cpp_return_pointer_from_functions: {
    lede: `A function can return a pointer, but the object it points at must outlive the return. A pointer to a local variable dangles immediately.`,
    paragraphs: [
      `The return type T* is an address. It is safe when it points at a static object, at storage the caller owns, or at an object whose lifetime you have documented. It is not safe when it points at a local. The local is destroyed as the function returns, and the caller receives an address that no longer refers to an object. Using that address is undefined behavior. Marking the local static keeps the object alive for the rest of the program, which is the old workaround and also a hidden global: every caller shares it, and it is not safe to treat it as a fresh buffer.`,
      `If the function is producing a new sequence, return std::vector or std::array by value. If it is selecting an existing element, return a pointer or a reference into the caller's container, and return nullptr when the selection fails. Do not allocate with new and return the raw pointer for the caller to remember to delete.`,
    ],
    points: [
      `A returned pointer must refer to a live object.`,
      `A pointer to a local dangles as soon as the function returns.`,
      `static storage outlives the call and is shared by every caller.`,
      `Prefer returning a container by value for new data.`,
    ],
    modern: `Return std::vector, std::optional, or a pointer into the caller's data. A factory that allocates should return std::unique_ptr, not a raw owning pointer.`,
    code: `#include <iostream>

int* selected(int (&ranks)[3], int index) {
    if (index < 0 || index >= 3) {
        return nullptr;
    }
    return &ranks[index];
}

int main() {
    int ranks[]{4, 8, 12};
    int* mid = selected(ranks, 1);
    int* missing = selected(ranks, 9);
    std::cout << "mid: " << *mid << std::endl;
    std::cout << "missing: " << (missing == nullptr ? "yes" : "no") << std::endl;
    *mid = 80;
    std::cout << "stored: " << ranks[1] << std::endl;
    return 0;
}
`,
    check: {
      q: `Why is returning &local wrong when local is an automatic variable?`,
      choices: [
        `The compiler copies local to the heap, so the pointer is merely slow`,
        `local is destroyed on return, so the pointer dangles`,
        `C++ forbids every function from returning a pointer`,
        `The pointer is automatically set to nullptr`,
      ],
      answer: 1,
      why: `Automatic storage ends when the function returns. The address does not refer to a live object.`,
    },
  },

  cpp_function_call_by_value: {
    lede: `By default, C++ passes arguments by value. The function receives a copy. Changing the parameter does not change the caller's object.`,
    paragraphs: [
      `The parameter is a separate object initialized from the argument. For an int, the bits are copied. For a class type, the copy constructor runs, unless the argument is a temporary and can be moved or elided. Assignments to the parameter assign to that copy. When the function returns, the copy is destroyed. The caller's object is unchanged. This is why a swap written with by-value parameters appears to exchange the values inside the function and then leaves the caller exactly as it was.`,
      `Pass by value when the function wants its own object: a small type such as int, or a sink it intends to store. It is the wrong tool when the point of the call is to modify the argument. It is also the wrong tool for a large object you only need to read, because the copy is wasted work. Copying a pointer by value copies the address, not the object, which is a different convention.`,
    ],
    points: [
      `The parameter is a copy of the argument.`,
      `Writes to the parameter stay inside the function.`,
      `A class argument is copy-constructed.`,
      `This is the default. No * or & is required.`,
    ],
    modern: `Pass small, cheap types by value. Pass large read-only objects by const reference. Take ownership by value and move from the parameter.`,
    code: `#include <iostream>

void swap_copies(int left, int right) {
    const int saved = left;
    left = right;
    right = saved;
    std::cout << "inside: " << left << " " << right << std::endl;
}

int main() {
    int a = 1;
    int b = 2;
    swap_copies(a, b);
    std::cout << "caller: " << a << " " << b << std::endl;
    return 0;
}
`,
    check: {
      q: `A function takes int x by value and sets x to 0. What happens to the caller's variable?`,
      choices: [
        `It becomes 0`,
        `It is unchanged, because x was a copy`,
        `It becomes nullptr`,
        `The program is ill-formed`,
      ],
      answer: 1,
      why: `Pass by value initializes a parameter object. Assigning to it does not assign to the argument.`,
    },
  },

  cpp_function_call_by_reference: {
    lede: `Call by reference passes an alias. The parameter name refers to the caller's object, so a swap written with references actually exchanges the caller's values.`,
    paragraphs: [
      `The parameter type is T&. The call looks ordinary. There is no & at the call and no * in the body. The parameter is not a copy. left = right assigns through the alias into the caller's object, which is why swap(int&, int&) works and swap(int, int) does not. A non-const reference requires an lvalue argument. You cannot pass a literal.`,
      `This is the same mechanism as any other reference parameter. The phrase "call by reference" is the older name for it, contrasted with call by value and call by pointer. Choose it when the function must update existing objects and null is not a possibility. Mark the reference const when the function should not update them. Do not take a non-const reference merely to peek at an int.`,
    ],
    points: [
      `T& parameters are aliases for the arguments.`,
      `The call site stays free of & and *.`,
      `A swap through references changes the caller.`,
      `Literals do not bind to non-const references.`,
    ],
    modern: `Use references for in-out parameters of class type and for read-only access via const T&. Returning a new pair or a struct is often clearer than swapping through out-parameters.`,
    code: `#include <iostream>

void swap_refs(int& left, int& right) {
    const int saved = left;
    left = right;
    right = saved;
}

int main() {
    int a = 1;
    int b = 2;
    swap_refs(a, b);
    std::cout << "caller: " << a << " " << b << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does swap(int& left, int& right) change the caller's variables?`,
      choices: [
        `The parameters are copies that are written back automatically`,
        `The parameters are aliases for those variables`,
        `Every C++ argument is passed as a pointer`,
        `The names left and right are global`,
      ],
      answer: 1,
      why: `A reference parameter is another name for the argument, so assignment updates the caller's object.`,
    },
  },

  cpp_function_call_by_pointer: {
    lede: `Call by pointer passes an address. The function reaches the caller's object with *, and the caller writes & at the call unless it already has a pointer.`,
    paragraphs: [
      `The parameter type is T*. The function copies the address. *left = *right writes the objects those addresses refer to, so a swap implemented with pointers does change the caller. The call is swap(&a, &b) when a and b are objects. If the caller already holds int*, it passes that pointer without another &. Forgetting the * assigns addresses to each other and does not swap the ints.`,
      `A pointer parameter can be null, so this convention is the one to use when "no object" is legal. It is noisier than a reference when null is not legal. Assigning to the pointer parameter reseats only the local copy. To make the caller’s pointer variable point somewhere else, the parameter must be a pointer to that pointer, or a reference to the pointer.`,
    ],
    points: [
      `The parameter receives an address, copied by value.`,
      `*parameter updates the caller's object.`,
      `The caller passes &object for an object.`,
      `The pointer may be null; a reference may not.`,
    ],
    modern: `Prefer a reference when the argument is required. Keep a pointer parameter when null is part of the API, and check it before every dereference.`,
    code: `#include <iostream>

void swap_ptrs(int* left, int* right) {
    if (left == nullptr || right == nullptr) {
        return;
    }
    const int saved = *left;
    *left = *right;
    *right = saved;
}

int main() {
    int a = 1;
    int b = 2;
    swap_ptrs(&a, &b);
    std::cout << "caller: " << a << " " << b << std::endl;
    return 0;
}
`,
    check: {
      q: `How does the caller pass an int object to void swap(int* left, int* right)?`,
      choices: [
        `swap(a, b), and the compiler takes the addresses`,
        `swap(&a, &b)`,
        `swap(*a, *b)`,
        `swap(a&, b&)`,
      ],
      answer: 1,
      why: `A pointer parameter expects an address. &a is the address of the object.`,
    },
  },

  unary_operators_overloading: {
    lede: `A unary operator takes one object. Overload it as a member, and the object becomes the operand. The usual ones are unary minus, logical not, and the increment operators.`,
    paragraphs: [
      `A member operator- with no parameters implements unary minus. The call -v is rewritten as v.operator-(). It should return a new value and leave the operand unchanged, unless the operator is one of the mutating ones. Logical not follows the same shape and should return bool. The prefix and postfix increment operators are also unary, but postfix takes a dummy int so the two overloads can be told apart. That dummy is covered on its own page.`,
      `Do not invent a meaning that readers cannot guess. Unary minus on a measurement should negate the measurement. It should not print, allocate, or reorder unrelated state. If the operation is not an obvious reading of the token, write a named function. Member operators can reach private data. A non-member unary operator takes one explicit parameter and needs to be a friend if the data is private.`,
    ],
    points: [
      `Member unary operator- takes no parameter.`,
      `-v means v.operator-().`,
      `Unary minus should return a new value and not mutate.`,
      `Use a named function when the token would be a surprise.`,
    ],
    modern: `Mark the member const when it does not modify *this. Return by value. Do not return a pointer to a temporary.`,
    code: `#include <iostream>

struct Vec2 {
    int x = 0;
    int y = 0;

    Vec2 operator-() const { return Vec2{-x, -y}; }

    bool operator!() const { return x == 0 && y == 0; }
};

int main() {
    const Vec2 east{3, 0};
    const Vec2 west = -east;
    const Vec2 zero{};
    std::cout << "west: " << west.x << " " << west.y << std::endl;
    std::cout << "east empty: " << (!east ? "yes" : "no") << std::endl;
    std::cout << "zero empty: " << (!zero ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `How is -v resolved when Vec2 overloads unary minus as a member?`,
      choices: [
        `v.operator-(v)`,
        `v.operator-()`,
        `operator-(v, v)`,
        `A built-in minus on the address of v`,
      ],
      answer: 1,
      why: `A member unary operator takes no extra parameter. The object before the token is *this.`,
    },
  },

  binary_operators_overloading: {
    lede: `A binary operator takes two operands. A member overload keeps the left operand as *this and takes the right operand as a parameter.`,
    paragraphs: [
      `v + w, written as a member, is v.operator+(w). The member can read both objects and should usually return a new object, leaving both operands unchanged. The same shape covers -, *, and /. If the left operand might be a built-in type, a member does not work, because the member is only considered when the left operand is the class. A non-member operator+(const Vec2&, const Vec2&) handles that symmetry. Make it a hidden friend if it needs private data.`,
      `Return the result by value. Returning a reference to a local sum dangles. Do not mutate the left operand inside operator+; that is what operator+= is for. Implementing + in terms of a by-value +=, or the reverse, keeps the two consistent. Assignment and compound assignment are separate overloads, not a side effect of the binary operator.`,
    ],
    points: [
      `Member operator+ takes the right-hand operand.`,
      `The left-hand object is *this.`,
      `Return a new value. Do not return a reference to a local.`,
      `A non-member is required when the left operand is not the class.`,
    ],
    modern: `Provide += as a member that returns *this, and implement + as a non-member that copies the left side and applies +=. Mark the pure operator const.`,
    code: `#include <iostream>

struct Vec2 {
    int x = 0;
    int y = 0;

    Vec2 operator+(const Vec2& other) const {
        return Vec2{x + other.x, y + other.y};
    }
};

int main() {
    const Vec2 left{1, 2};
    const Vec2 right{4, 6};
    const Vec2 sum = left + right;
    std::cout << "sum: " << sum.x << " " << sum.y << std::endl;
    std::cout << "left: " << left.x << " " << left.y << std::endl;
    return 0;
}
`,
    check: {
      q: `What should operator+ return?`,
      choices: [
        `A reference to the left operand after changing it`,
        `A new object holding the sum, leaving both operands alone`,
        `void, and write the sum through a global`,
        `A pointer to a local Vec2`,
      ],
      answer: 1,
      why: `Binary + produces a value. Mutating the left operand is the job of +=, and a pointer to a local would dangle.`,
    },
  },

  relational_operators_overloading: {
    lede: `Relational operators compare two objects and return bool. Overload them so the signs agree with each other: if a < b, then b < a is false and a == b is false.`,
    paragraphs: [
      `A member operator< takes the right-hand object and returns bool. It must be const. Define the order in one place. A typical rule compares the first field and uses the second only as a tie break, the same way std::pair is ordered. The other relations should match that rule. If you write them by hand, it is easy to make < and == disagree, and then standard algorithms that assume a strict weak ordering misbehave.`,
      `C++20 can generate the set from one operator<=>. Returning std::strong_ordering::equal, ::less, or ::greater from a defaulted or written three-way comparison gives you ==, !=, <, >, <=, and >=. Write a comparison only when the order is part of the type's meaning. A type with no natural order should not pretend to have one just so it can live in a std::set; give the set a comparator instead.`,
    ],
    points: [
      `Comparison operators return bool and should be const.`,
      `The relations must agree with one operator's order.`,
      `A strict weak ordering is what associative containers require.`,
      `C++20 operator<=> can generate the full set.`,
    ],
    modern: `Default operator<=> and operator== when every member should participate in member order. Write them by hand when one field is an identity and another is a cache that must not affect equality.`,
    code: `#include <iostream>

struct Card {
    int rank = 0;
    int suit = 0;

    bool operator<(const Card& other) const {
        if (rank != other.rank) {
            return rank < other.rank;
        }
        return suit < other.suit;
    }
};

int main() {
    const Card low{2, 0};
    const Card high{10, 1};
    const Card same{10, 1};
    std::cout << "low < high: " << (low < high ? "yes" : "no") << std::endl;
    std::cout << "high < low: " << (high < low ? "yes" : "no") << std::endl;
    std::cout << "high < same: " << (high < same ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `What is required of an overloaded operator< used to order keys?`,
      choices: [
        `It returns the greater object by value`,
        `It returns bool and defines a consistent order`,
        `It prints both objects`,
        `It must be a virtual function`,
      ],
      answer: 1,
      why: `Relational operators yield bool. Containers and algorithms assume the order is consistent.`,
    },
  },

  input_output_operators_overloading: {
    lede: `operator<< and operator>> are overloaded as non-members so the stream can sit on the left. They should return the stream, and they need to be friends if the data is private.`,
    paragraphs: [
      `std::cout << card is a call with the stream as the left operand. A member of Card would require the card to be on the left, which is the wrong shape. The overload is therefore a function taking std::ostream& and const Card&, or std::istream& and Card&. It returns the stream reference so insertions and extractions can chain. A friend declaration inside the class lets that function read private members without making the members public.`,
      `The output operator should not mutate the object and should not reset formatting flags the caller still needs, unless you save and restore them. The input operator should update the object only when the extraction succeeds, and it should leave the stream's failbit set when it does not. Do not open files or prompt inside the operator. The caller decides which stream is attached.`,
    ],
    points: [
      `The stream is the left operand, so the overload is not a member.`,
      `Return the stream reference to allow chaining.`,
      `A friend can reach private data.`,
      `Input should set the fail state instead of inventing a value quietly.`,
    ],
    modern: `Prefer std::format or a formatter specialization for new output. Keep operator<< when the type should drop into existing stream code. Take the stream by reference, never by value.`,
    code: `#include <iostream>
#include <sstream>
#include <string>

struct Point {
    int x = 0;
    int y = 0;

    friend std::ostream& operator<<(std::ostream& out, const Point& point) {
        return out << point.x << " " << point.y;
    }

    friend std::istream& operator>>(std::istream& in, Point& point) {
        return in >> point.x >> point.y;
    }
};

int main() {
    std::istringstream input("3 4");
    Point point;
    input >> point;
    std::ostringstream output;
    output << point;
    std::cout << "text: " << output.str() << std::endl;
    std::cout << "ok: " << (input ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `Why is operator<< for a class usually not a member?`,
      choices: [
        `Members cannot return a value`,
        `The left operand is the stream, not the class object`,
        `friend functions are the only functions allowed to print`,
        `The language reserves << for built-in types`,
      ],
      answer: 1,
      why: `A member operator would require the class object on the left. Stream insertion has the stream on the left.`,
    },
  },

  increment_decrement_operators_overloading: {
    lede: `Prefix ++ takes no parameter and returns a reference to the updated object. Postfix ++ takes a dummy int and returns the old value by copy.`,
    paragraphs: [
      `The two spellings of ++ are two overloads. Prefix is T& operator++(). It updates *this and returns *this. Postfix is T operator++(int). The int parameter is unused. Its only job is to give the postfix form a different signature. The body copies the old value, updates *this, and returns the copy. -- follows the same pair of signatures. The compiler writes the dummy argument itself. You do not pass an int at the call.`,
      `Because postfix returns a copy, ++ on a class type can be more expensive than prefix, just as it is for iterators. The copy must be a real value, not a reference to *this, or the caller would observe the new value and the distinction would disappear. Do not make postfix return a reference to a local copy. That reference dangles.`,
    ],
    points: [
      `Prefix is operator++() and returns *this.`,
      `Postfix is operator++(int) and returns the previous value.`,
      `The int parameter is a dummy. Callers do not supply it.`,
      `The same split applies to --.`,
    ],
    modern: `Implement postfix by copying, calling prefix, and returning the copy. Callers who do not need the old value should use prefix.`,
    code: `#include <iostream>

struct Counter {
    int n = 0;

    Counter& operator++() {
        ++n;
        return *this;
    }

    Counter operator++(int) {
        const Counter previous = *this;
        ++(*this);
        return previous;
    }
};

int main() {
    Counter counter;
    const Counter from_prefix = ++counter;
    const Counter from_postfix = counter++;
    std::cout << "now: " << counter.n << std::endl;
    std::cout << "prefix saw: " << from_prefix.n << std::endl;
    std::cout << "postfix saw: " << from_postfix.n << std::endl;
    return 0;
}
`,
    check: {
      q: `What is the dummy int on operator++(int) for?`,
      choices: [
        `It sets how much to add`,
        `It distinguishes postfix from prefix`,
        `It is the value before the increment, supplied by the caller`,
        `It selects which member to increment`,
      ],
      answer: 1,
      why: `Prefix and postfix need different signatures. The compiler passes the dummy int for the postfix form.`,
    },
  },

  assignment_operators_overloading: {
    lede: `operator= copies into an object that already exists. It returns *this so assignments can chain, and it must tolerate self-assignment.`,
    paragraphs: [
      `The copy assignment operator is T& operator=(const T&). It is not the copy constructor. The constructor runs when an object is created. Assignment runs when both objects already exist. The body copies the needed state from the other object into *this and returns *this as a reference. Returning void still assigns, but then a = b = c fails to compile because the middle result is not an object you can assign from.`,
      `If the left and right sides are the same object, a naive implementation that releases its resource before copying from the other side destroys the data it meant to copy. Test this != &other before that kind of release, or copy into a temporary and swap. The compiler writes a member-wise assignment if you do not declare one. Write your own only when the class manages a resource. If you write the destructor, the copy constructor, or the copy assignment, think through all five special members.`,
    ],
    points: [
      `Assignment updates an existing object. A constructor creates one.`,
      `Return *this as T& so a = b = c chains.`,
      `Self-assignment must stay correct.`,
      `Let the compiler generate it unless the class owns a resource.`,
    ],
    modern: `Follow the Rule of Zero and store resources in members that already assign themselves. If you must write assignment, use copy-and-swap so self-assignment is safe without a special case.`,
    code: `#include <iostream>

struct Box {
    int width = 0;

    Box& operator=(const Box& other) {
        if (this != &other) {
            width = other.width;
        }
        return *this;
    }
};

int main() {
    Box a;
    Box b;
    b.width = 8;
    Box c;
    c.width = 3;
    a = b = c;
    b = b;
    std::cout << "a: " << a.width << std::endl;
    std::cout << "b: " << b.width << std::endl;
    std::cout << "c: " << c.width << std::endl;
    return 0;
}
`,
    check: {
      q: `How is copy assignment different from the copy constructor?`,
      choices: [
        `Assignment runs on an object that already exists`,
        `Assignment creates a new object and constructor updates an old one`,
        `They are two names for the same function`,
        `Assignment cannot see private members`,
      ],
      answer: 0,
      why: `The constructor initializes a new object. operator= replaces the state of an object that is already alive.`,
    },
  },

  function_call_operator_overloading: {
    lede: `operator() lets an object be called like a function. The parameter list is yours. This is how function objects and most lambdas behave.`,
    paragraphs: [
      `A member operator() may take any number of parameters and return any type. The call scale(4) on an object becomes scale.operator()(4). You are not changing how functions are called. You are giving this class a call operator. The object can store state that an ordinary function would have to take as an extra argument or keep in a global. A lambda is a unique class with a call operator and, when it captures, data members.`,
      `The call operator can be overloaded on its parameter list, and it can be const when it does not modify the object. Algorithms such as std::sort take any callable, so a class with operator() can be passed where a function pointer would also work. Prefer a named function when there is no state. Prefer a call operator, or a lambda, when the operation needs to carry data.`,
    ],
    points: [
      `obj(args) calls obj.operator()(args).`,
      `The parameter list is not fixed by the language.`,
      `The object can store state the call uses.`,
      `A lambda is a class type with a call operator.`,
    ],
    modern: `Mark operator() const unless it changes the object's members. A mutable lambda is the version whose call operator is non-const.`,
    code: `#include <iostream>

struct Scale {
    int factor = 1;

    int operator()(int value) const { return value * factor; }
};

int main() {
    const Scale triple{3};
    const Scale identity{};
    std::cout << "triple: " << triple(5) << std::endl;
    std::cout << "identity: " << identity(5) << std::endl;
    return 0;
}
`,
    check: {
      q: `What does scale(5) mean when scale is an object with operator()?`,
      choices: [
        `It calls a global function and ignores the object`,
        `It calls scale.operator()(5)`,
        `It indexes the object as if it were an array`,
        `It is ill-formed because only functions can be called`,
      ],
      answer: 1,
      why: `The call operator is an ordinary member. The object is *this and the parenthesized list is the argument list.`,
    },
  },

  subscripting_operator_overloading: {
    lede: `operator[] lets an object use index syntax. Return a reference when the caller should be able to assign through the index.`,
    paragraphs: [
      `A member operator[] takes the index and returns the selected element. card[i] = 4 works only if the return type is a reference to that element. Returning by value lets the caller read a copy and then assign to the copy, which does not change the object. Provide a const overload that returns a const reference so a const object can be read and cannot be written. The index type is usually std::size_t. A signed int is common in older examples and forces a cast at the boundary.`,
      `The operator does not have to mean "address plus index." A map-like type can accept a key. Whatever it accepts, out-of-range behavior has to be a decision: assert, throw std::out_of_range, or, for the unchecked form, document that the caller must pass a valid index. Do not return a reference to a local, and do not quietly hand back a different element after printing an error. That hides the bug and still looks like success.`,
    ],
    points: [
      `A non-const operator[] should return a reference.`,
      `A const overload returns a const reference.`,
      `Returning by value makes card[i] = 4 useless.`,
      `Pick one out-of-range policy and stick to it.`,
    ],
    modern: `Also consider a member at() that throws, matching the standard containers, and keep operator[] unchecked or tightly documented. C++23 adds multidimensional operator[].`,
    code: `#include <iostream>
#include <stdexcept>

struct Deck {
    int cards[3]{2, 7, 11};

    int& operator[](int index) {
        if (index < 0 || index >= 3) {
            throw std::out_of_range("deck index");
        }
        return cards[index];
    }
};

int main() {
    Deck deck;
    deck[1] = 70;
    std::cout << "middle: " << deck[1] << std::endl;
    std::cout << "sum: " << deck[0] + deck[1] + deck[2] << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does a useful operator[] return a reference?`,
      choices: [
        `So the caller can assign to the selected element`,
        `Because a subscript is not allowed to return a value`,
        `So the index is copied into the object`,
        `Because references are faster than every int`,
      ],
      answer: 0,
      why: `Assignment through the subscript needs an lvalue referring to the element, not a temporary copy.`,
    },
  },

  class_member_access_operator_overloading: {
    lede: `operator-> makes an object behave like a pointer. It must be a member, and it must return either a pointer or another object that itself has operator->.`,
    paragraphs: [
      `The expression handle->rank is rewritten using the overload. If operator-> returns a raw pointer, the built-in arrow finishes the job and selects the member. If it returns a class object, the compiler calls operator-> on that object and repeats until a pointer comes out. The overload takes no parameters. You cannot write it as a non-member. It is the hook behind smart pointers: the object stores a pointer, and -> forwards to it, often after a check.`,
      `operator* is usually overloaded beside it so *handle yields a reference and handle->member is sugar for (*handle).member. Returning a pointer that the class does not actually own, or a pointer to a local, makes the arrow dangle. std::unique_ptr and std::shared_ptr already implement this protocol. Write your own only when you are building a handle with a real extra policy, not as a way to make ordinary member access look indirect.`,
    ],
    points: [
      `operator-> is a member and takes no parameters.`,
      `It returns a pointer, or an object that has operator->.`,
      `The built-in arrow then selects the member.`,
      `Pair it with operator* so the handle matches pointer syntax.`,
    ],
    modern: `Use std::unique_ptr when the policy is ownership. A custom operator-> is for a proxy or a checked view, and the pointer it returns must stay valid for the full expression.`,
    code: `#include <iostream>

struct Card {
    int rank = 0;
};

struct Handle {
    Card* card = nullptr;

    Card* operator->() const { return card; }

    Card& operator*() const { return *card; }
};

int main() {
    Card ace{14};
    const Handle handle{&ace};
    std::cout << "rank: " << handle->rank << std::endl;
    (*handle).rank = 1;
    std::cout << "now: " << handle->rank << std::endl;
    return 0;
}
`,
    check: {
      q: `What must an overloaded operator-> return?`,
      choices: [
        `void`,
        `The member that was accessed, by value`,
        `A pointer, or another object that overloads operator->`,
        `An int index into a hidden array`,
      ],
      answer: 2,
      why: `The compiler keeps applying -> until it gets a pointer, then uses the built-in member access.`,
    },
  },

  lib_multiset: {
    lede: `std::multiset keeps keys in comparator order and allows equivalent keys to appear more than once. Lookup and insert are logarithmic.`,
    paragraphs: [
      `A multiset is the same ordered tree as std::set, except insert of a key that compares equivalent still stores another node. size counts every node. count returns how many keys are equivalent to the argument, and equal_range returns the half-open iterator pair covering them. There is still no operator[], and the keys are const through iterators. Erase of a key removes every equivalent key. Erase of an iterator removes one node.`,
      `Use a multiset when duplicates are data, not accidents, and you still want order: several events with the same timestamp, several cards of the same rank. If you do not need order, unordered_multiset is the hash version. If you need a count rather than repeated keys, a map from key to int is often clearer. Do not use a multiset as a bag you later pretend is unique.`,
    ],
    points: [
      `Equivalent keys are stored again. size grows.`,
      `count reports how many, not just whether.`,
      `equal_range covers one run of equivalent keys.`,
      `erase(key) removes the whole run. erase(iterator) removes one.`,
    ],
    modern: `C++20 adds multiset::contains. Iteration is still comparator order, not insertion order. A transparent comparator enables heterogeneous lookup the same way it does for set.`,
    code: `#include <iostream>
#include <set>

int main() {
    std::multiset<int> ranks{3, 1, 3, 2};
    ranks.insert(3);
    std::cout << "size: " << ranks.size() << std::endl;
    std::cout << "count 3: " << ranks.count(3) << std::endl;
    std::cout << "has 9: " << (ranks.contains(9) ? "yes" : "no") << std::endl;

    std::cout << "items:";
    for (int rank : ranks) {
        std::cout << " " << rank;
    }
    std::cout << std::endl;

    const auto one = ranks.find(3);
    ranks.erase(one);
    std::cout << "after one erase: " << ranks.count(3) << std::endl;
    ranks.erase(3);
    std::cout << "after key erase: " << ranks.count(3) << std::endl;
    std::cout << "final size: " << ranks.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `How does std::multiset treat a second insert of an equivalent key?`,
      choices: [
        `It rejects the insert and leaves size unchanged`,
        `It stores another node and size increases`,
        `It replaces the old key and invalidates every iterator`,
        `It sorts the container into insertion order`,
      ],
      answer: 1,
      why: `multiset allows equivalent keys. insert adds a node instead of reporting a duplicate.`,
    },
  },
};
