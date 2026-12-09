import type { LessonBody } from "./types";

export const part6: Record<string, LessonBody> = {
  lib_array: {
    lede: `std::array<T, N> is a contiguous container whose length is part of the type. It does not grow, and it does not decay to a pointer when you pass it by value.`,
    paragraphs: [
      `A built-in array decays to a pointer at a function boundary, so the length has to travel in a second argument. std::array keeps that length as the template parameter N. The object is copyable, returnable, and comparable, and size is a constant expression. Storage is inside the object, so a local array of a few ints never calls the allocator. at checks the index and throws std::out_of_range. operator[] does not check, and it is the one you use when the index is already known to be valid.`,
      `Because N is part of the type, std::array<int, 4> and std::array<int, 5> are different types and will not bind to the same function parameter unless you template on N. That is the point of the type: the compiler can see the bound. Use std::array for tables, small vectors of coefficients, and lookup keys whose length is a real invariant. When the length is a runtime value, use std::vector instead. Passing std::array by const reference avoids a copy of the whole object.`,
    ],
    points: [
      `N is a compile-time constant, so the container cannot grow or shrink.`,
      `Elements are contiguous. data() returns a T* to the first element.`,
      `at throws std::out_of_range. operator[] does not check.`,
      `Copying the array copies every element. Pass a const reference to read it.`,
    ],
    modern: `C++20 std::to_array builds a std::array from a built-in array without decaying it, and std::span views those contiguous elements without owning them. std::ranges::sort accepts a std::array directly.`,
    code: `
#include <array>
#include <iostream>
#include <string>

int main() {
    std::array<int, 5> primes{2, 3, 5, 7, 11};
    primes.at(4) = 13;

    std::cout << "size: " << primes.size() << std::endl;
    std::cout << "front: " << primes.front() << std::endl;
    std::cout << "back: " << primes.back() << std::endl;

    std::cout << "items:";
    for (int value : primes) {
        std::cout << " " << value;
    }
    std::cout << std::endl;

    std::array<std::string, 3> names{"ada", "grace", "linus"};
    names[0] = "ada lovelace";
    std::cout << "name0: " << names[0] << std::endl;
    std::cout << "name1: " << names.at(1) << std::endl;
    std::cout << "name2: " << names[2] << std::endl;

    std::array<int, 5> copy = primes;
    copy[0] = 0;
    std::cout << "copy0: " << copy[0] << std::endl;
    std::cout << "orig0: " << primes[0] << std::endl;

    int sum = 0;
    for (int value : primes) {
        sum += value;
    }
    std::cout << "sum: " << sum << std::endl;
    std::cout << "empty: " << (primes.empty() ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `What is true of std::array<int, 4>?`,
      choices: [
        `Its length can change when you call push_back`,
        `The length 4 is part of the type and the elements are contiguous`,
        `It always allocates its buffer on the heap`,
        `operator[] throws std::out_of_range on a bad index`,
      ],
      answer: 1,
      why: `N is a template argument, storage is inside the object, and only at performs a bounds check.`,
    },
  },
  lib_vector: {
    lede: `std::vector is the default contiguous container. It grows by allocating a larger buffer and moving elements when size would pass capacity.`,
    paragraphs: [
      `size is the number of constructed elements. capacity is how many elements fit in the current buffer before a reallocation. push_back and emplace_back append. insert shifts later elements toward the end. Indexing is constant time because the buffer is one block. A reallocation invalidates every pointer, reference, and iterator into that buffer. Call reserve when you know an upper bound and want to keep existing pointers stable across later appends.`,
      `vector is the right container when you mostly append, you need random access, or you will hand the buffer to a C API through data(). It is the wrong container when you constantly insert at the front: every front insert moves the tail. operator[] does not check bounds. at does, and it throws std::out_of_range. A vector of bool is a specialization that does not store real bool objects. Avoid it when you need bool& or a normal iterator.`,
    ],
    points: [
      `Storage is contiguous. data() is a T* you can pass to a C function.`,
      `reserve sets capacity. It does not change size or construct elements.`,
      `push_back may reallocate and invalidate all iterators and references.`,
      `insert in the middle shifts every later element and is linear in the tail.`,
    ],
    modern: `C++20 std::erase and std::erase_if replace the erase-remove idiom on vector, and std::span views a vector buffer without copying it. std::ranges::sort works on the vector directly.`,
    code: `
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<int> scores{88, 91, 76};
    scores.reserve(8);
    scores.push_back(95);
    scores.insert(scores.begin() + 1, 80);

    std::cout << "size: " << scores.size() << std::endl;
    std::cout << "fits: " << (scores.capacity() >= scores.size() ? "yes" : "no") << std::endl;

    std::cout << "items:";
    for (int score : scores) {
        std::cout << " " << score;
    }
    std::cout << std::endl;

    scores.pop_back();
    std::cout << "after pop:";
    for (std::size_t index = 0; index < scores.size(); ++index) {
        std::cout << " " << scores[index];
    }
    std::cout << std::endl;

    std::vector<std::string> tags;
    tags.emplace_back("cpp");
    tags.emplace_back("stl");
    std::cout << "tag0: " << tags.at(0) << std::endl;
    std::cout << "tag1: " << tags.at(1) << std::endl;

    std::vector<int> extra{1, 2};
    scores.insert(scores.end(), extra.begin(), extra.end());
    std::cout << "tail: " << scores.back() << std::endl;
    std::cout << "final size: " << scores.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does reserve do on a std::vector?`,
      choices: [
        `It constructs that many default elements and increases size`,
        `It deletes elements until size equals the requested capacity`,
        `It allocates room for at least that many elements without changing size`,
        `It freezes the vector so later push_back calls are ill-formed`,
      ],
      answer: 2,
      why: `reserve changes capacity only. size changes when you insert or erase elements.`,
    },
  },
  lib_deque: {
    lede: `std::deque is a double-ended sequence with random-access indexing. Push and pop at either end are amortized constant time.`,
    paragraphs: [
      `deque is not one contiguous buffer. A typical implementation keeps a map of fixed-size blocks, so push_front does not slide every existing element the way vector does. operator[] and at are still constant time. Iterators are random-access, but a pointer to element i plus one is not a pointer to element i + 1 across a block boundary. Do not pass deque::data to a C API. There is no data() member, because the elements are not one array.`,
      `Inserting or erasing in the middle invalidates all iterators and references. Inserting at either end invalidates iterators, but references and pointers to existing elements stay valid. That distinction matters when you hold an element address and then push_back. Use deque when a queue needs fast growth at both ends and still wants operator[]. Use vector when the consumer needs a single contiguous allocation. Use list when you need stable iterators across middle inserts.`,
    ],
    points: [
      `push_front and push_back are both amortized constant time.`,
      `operator[] is valid. The elements are not one contiguous array.`,
      `End insertion keeps references valid and invalidates iterators.`,
      `A middle insert invalidates every iterator and reference.`,
    ],
    modern: `C++20 std::erase and std::erase_if work on deque, so you do not hand-write the walk-and-erase loop. std::span does not view a whole deque, because the blocks are not one contiguous range.`,
    code: `
#include <deque>
#include <iostream>

int main() {
    std::deque<int> nums{2, 3};
    nums.push_front(1);
    nums.push_back(4);
    nums.insert(nums.begin() + 2, 9);

    std::cout << "size: " << nums.size() << std::endl;
    std::cout << "items:";
    for (int value : nums) {
        std::cout << " " << value;
    }
    std::cout << std::endl;

    std::cout << "at2: " << nums.at(2) << std::endl;
    nums.pop_front();
    nums.pop_back();
    std::cout << "front: " << nums.front() << std::endl;
    std::cout << "back: " << nums.back() << std::endl;

    std::deque<int> more;
    more.push_back(5);
    more.push_front(0);
    nums.insert(nums.end(), more.begin(), more.end());

    std::cout << "joined:";
    for (int value : nums) {
        std::cout << " " << value;
    }
    std::cout << std::endl;
    std::cout << "final size: " << nums.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `Why is there no data() on std::deque?`,
      choices: [
        `The elements are not stored as one contiguous array`,
        `deque forbids operator[]`,
        `push_front is linear in the current size`,
        `References to elements die on every push_back`,
      ],
      answer: 0,
      why: `deque is a sequence of blocks. Random access works, but the values are not one C array.`,
    },
  },
  lib_list: {
    lede: `std::list is a doubly linked list. Insert and erase at a known iterator do not move the other elements, and they do not invalidate the other iterators.`,
    paragraphs: [
      `Each element lives in its own node with pointers to the previous and next node. splice moves nodes from one list to another in constant time when you splice a single element or a whole list. That is the operation vector cannot match. The cost is scattered allocation: every insert can call the allocator, and walking the list jumps through the heap. There is no operator[]. Advance an iterator N steps and you pay N pointer chases. size() is constant time since C++11.`,
      `Use list when the program holds iterators across inserts, or when it reorders large objects by relinking nodes. Do not use it as a default sequence. A vector of the same elements is usually faster to scan because the cache line holds several values. remove(value) erases every equal element. erase(iterator) erases one node and returns the following iterator. After erase, only iterators to the erased node are invalid. Iterators to the neighbors remain usable.`,
    ],
    points: [
      `Bidirectional iterators only. There is no random access and no operator[].`,
      `insert and erase do not invalidate iterators to the other nodes.`,
      `splice relinks nodes and does not copy the elements.`,
      `A full walk is linear, and node allocations dominate small-element lists.`,
    ],
    modern: `C++20 std::erase and std::erase_if also accept list, which is clearer than calling the member remove when the predicate is not equality. Ranges algorithms that need random access, including ranges::sort, do not accept a list.`,
    code: `
#include <iostream>
#include <list>

int main() {
    std::list<int> nums{2, 3};
    nums.push_front(1);
    nums.push_back(4);

    auto cursor = nums.begin();
    ++cursor;
    nums.insert(cursor, 9);

    std::cout << "size: " << nums.size() << std::endl;
    std::cout << "items:";
    for (int value : nums) {
        std::cout << " " << value;
    }
    std::cout << std::endl;

    nums.remove(9);
    std::cout << "front: " << nums.front() << std::endl;
    std::cout << "back: " << nums.back() << std::endl;

    std::list<int> tail{7, 8};
    nums.splice(nums.end(), tail);
    std::cout << "spliced:";
    for (int value : nums) {
        std::cout << " " << value;
    }
    std::cout << std::endl;
    std::cout << "tail size: " << tail.size() << std::endl;
    std::cout << "final size: " << nums.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does splice do between two std::list objects?`,
      choices: [
        `It sorts both lists`,
        `It copies elements into a new contiguous buffer`,
        `It swaps the two container allocators only`,
        `It relinks existing nodes without copying their values`,
      ],
      answer: 3,
      why: `splice changes node pointers. The elements stay in the nodes they already occupy.`,
    },
  },
  lib_forward_list: {
    lede: `std::forward_list is a singly linked list. You insert and erase after a given iterator, and there is no fast path to the previous node.`,
    paragraphs: [
      `The container keeps one pointer per node, so it is smaller than std::list and still not contiguous. push_front and insert_after are the mutators you actually use. There is no push_back, because reaching the last node would be linear unless the container cached a tail pointer, and it does not. before_begin() is a non-dereferenceable iterator that sits in front of the first element, which is how you insert at the front with insert_after. pop_front removes the first node.`,
      `forward_list has no size() member. A count is a walk. That is intentional: storing a size would cost a word and an update on every splice, and the type was designed for the case where that word matters. erase_after returns the iterator following the erased element. Iterators to other nodes stay valid. Use this container only when a singly linked shape is part of the design, such as an intrusive-style chain of small nodes. For ordinary code, vector or list is easier to get right.`,
    ],
    points: [
      `insert_after and erase_after are the position-based mutators.`,
      `before_begin() lets you insert a new first element.`,
      `There is no size(), no operator[], and no push_back.`,
      `Iterators are forward-only. You cannot decrement them.`,
    ],
    modern: `C++20 std::erase and std::erase_if have overloads for forward_list, so a predicate erase does not require a hand-written erase_after loop. It is still not a random-access range, so ranges::sort will not accept it.`,
    code: `
#include <forward_list>
#include <iostream>

int main() {
    std::forward_list<int> nums{20, 30};
    nums.push_front(10);
    auto inserted = nums.insert_after(nums.begin(), 15);
    std::cout << "inserted: " << *inserted << std::endl;

    std::cout << "items:";
    int count = 0;
    for (int value : nums) {
        std::cout << " " << value;
        ++count;
    }
    std::cout << std::endl;
    std::cout << "count: " << count << std::endl;

    nums.pop_front();
    std::cout << "front: " << nums.front() << std::endl;

    nums.insert_after(nums.before_begin(), 5);
    std::cout << "new front: " << nums.front() << std::endl;

    nums.pop_front();
    std::cout << "after second pop:";
    for (int value : nums) {
        std::cout << " " << value;
    }
    std::cout << std::endl;
    std::cout << "empty: " << (nums.empty() ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `How do you insert a node at the front of a std::forward_list?`,
      choices: [
        `Call push_back on an empty list only`,
        `Call insert_after on before_begin(), or call push_front`,
        `Call operator[] with index 0`,
        `Call size() and then insert at that index`,
      ],
      answer: 1,
      why: `The list is singly linked. The front is reached from before_begin() or from push_front, not from a back pointer.`,
    },
  },
  lib_set: {
    lede: `std::set stores unique keys in order, using the comparator. Insert, erase, and lookup are logarithmic in the number of elements.`,
    paragraphs: [
      `The default comparator is std::less<Key>, so iteration runs from smallest to largest. insert of a key that is already present does nothing and returns a pair whose bool is false. The node is usually a red-black tree, so iterators stay valid across insert and across erase of a different element. There is no operator[]. A set is not a hash table and it is not a sorted vector. Lower_bound and upper_bound give you the insertion point without a second search after you already walked the tree.`,
      `Use set when you need uniqueness and ordered traversal together, or when you interleave inserts with predecessor queries. If you only need uniqueness and you do not care about order, unordered_set is the average-case constant-time alternative. If the data is built once and then only searched, a sorted vector plus binary_search often beats a node-based tree because the keys sit in one buffer. Do not modify a key in place through a const_cast. The order would silently break. Erase and reinsert instead.`,
    ],
    points: [
      `Keys are unique. A second insert of an equivalent key is rejected.`,
      `Iteration order follows the comparator, not insertion order.`,
      `contains(key) is the C++20 lookup that returns bool.`,
      `Iterators to other elements survive insert and erase.`,
    ],
    modern: `C++20 adds set::contains. Heterogeneous lookup is optional: pass a transparent comparator such as std::less<void> if you want to search a set of std::string with a std::string_view and no temporary string.`,
    code: `
#include <iostream>
#include <set>

int main() {
    std::set<int> ids{3, 1, 2, 1};
    ids.insert(4);
    auto second = ids.insert(2);

    std::cout << "size: " << ids.size() << std::endl;
    std::cout << "dup inserted: " << (second.second ? "yes" : "no") << std::endl;

    std::cout << "items:";
    for (int id : ids) {
        std::cout << " " << id;
    }
    std::cout << std::endl;

    std::cout << "has 2: " << (ids.contains(2) ? "yes" : "no") << std::endl;
    std::cout << "has 9: " << (ids.contains(9) ? "yes" : "no") << std::endl;

    ids.erase(1);
    std::cout << "after erase:";
    for (int id : ids) {
        std::cout << " " << id;
    }
    std::cout << std::endl;
    std::cout << "final size: " << ids.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `What happens when you insert a key that is already in a std::set?`,
      choices: [
        `The node is stored a second time and size increases`,
        `The container switches to insertion order`,
        `The insert is rejected and the returned bool is false`,
        `The old key is replaced and every iterator is invalidated`,
      ],
      answer: 2,
      why: `set stores unique keys. insert reports failure in the bool of the returned pair and leaves the tree unchanged.`,
    },
  },
  lib_map: {
    lede: `std::map stores unique keys in comparator order, each associated with a mapped value. Lookup and insert are logarithmic.`,
    paragraphs: [
      `The value type is std::pair<const Key, T>. The key is const so you cannot reorder the tree by writing through an iterator. operator[] default-constructs a mapped value when the key is absent, then returns a reference. That is convenient and also a footgun: a read written as table[key] inserts a zero or an empty value. Use find, at, or contains when a missing key should not create an entry. at throws std::out_of_range. insert and emplace leave an existing value alone. operator[] and insert_or_assign overwrite it.`,
      `try_emplace, added in C++17, constructs the mapped value only if the key is new, and it does not move from your arguments when the key is already present. That matters when the mapped type is expensive or move-only. Iteration is sorted by key, not by insertion time. References and iterators to existing elements stay valid on insert. Erase invalidates only the erased element. Use map when order and uniqueness both matter. Use unordered_map when the order of keys is irrelevant and you want average constant time.`,
    ],
    points: [
      `operator[] inserts a default mapped value if the key is missing.`,
      `at throws if the key is absent. contains returns bool and inserts nothing.`,
      `Keys are const inside the pair. Change a key by erase and reinsert.`,
      `In-order iteration follows the comparator.`,
    ],
    modern: `C++20 map::contains replaces the find-and-compare-to-end test. Transparent comparators such as std::less<void> are optional and let you look up a std::string key with a std::string_view, while C++17 try_emplace avoids constructing the mapped value on a failed insert.`,
    code: `
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> scores;
    scores.insert({"bob", 80});
    scores.emplace("ada", 95);
    scores["cara"] = 88;
    scores["bob"] = 82;

    std::cout << "size: " << scores.size() << std::endl;
    for (const auto& [name, score] : scores) {
        std::cout << name << ": " << score << std::endl;
    }

    std::cout << "has ada: " << (scores.contains("ada") ? "yes" : "no") << std::endl;
    std::cout << "has noah: " << (scores.contains("noah") ? "yes" : "no") << std::endl;
    std::cout << "ada at: " << scores.at("ada") << std::endl;

    scores.erase("bob");
    std::cout << "size after erase: " << scores.size() << std::endl;
    std::cout << "has bob: " << (scores.contains("bob") ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `What does operator[] do when the key is not already in a std::map?`,
      choices: [
        `It inserts a default-constructed mapped value and returns a reference to it`,
        `It throws std::out_of_range`,
        `It returns an empty optional and leaves the map unchanged`,
        `It sorts the map by mapped value instead of by key`,
      ],
      answer: 0,
      why: `operator[] is an inserting lookup. Use contains, find, or at when a missing key must not create an entry.`,
    },
  },
  lib_multimap: {
    lede: `std::multimap keeps keys in comparator order and allows more than one entry with an equivalent key. There is no operator[].`,
    paragraphs: [
      `Each insert adds a node even when the key is already present. count(key) returns how many elements compare equivalent, and equal_range returns the half-open iterator pair that covers them. The relative order of equivalent keys is the order they were inserted. That stability is part of the container contract since C++11, so a later insert of the same key is placed after the keys already stored, not in an arbitrary slot. Iteration of the whole container is still sorted by key, with ties broken by insertion order.`,
      `Because duplicates are legal, a lookup is a range, not a single iterator. contains, added in C++20, answers only whether the range is non-empty. It does not tell you how many matches exist. Use count or equal_range for that. Erase(key) removes every equivalent element and returns how many were removed. Erase(iterator) removes one. There is still no operator[], because the container would not know which of the duplicates to return. Prefer multimap over a map of vectors when the library algorithm you are calling already speaks equal_range.`,
    ],
    points: [
      `Equivalent keys are allowed and stay in insertion order relative to each other.`,
      `equal_range is the lookup that returns every match.`,
      `contains reports presence. count reports how many.`,
      `There is no operator[] and no at.`,
    ],
    modern: `C++20 multimap::contains is the bool lookup and does not collapse duplicates. Transparent comparators remain optional: std::less<void> enables heterogeneous equal_range without building a temporary key.`,
    code: `
#include <iostream>
#include <map>
#include <string>

int main() {
    std::multimap<std::string, int> grades;
    grades.insert({"ada", 90});
    grades.insert({"ada", 95});
    grades.emplace("bob", 70);
    grades.emplace("ada", 88);

    std::cout << "size: " << grades.size() << std::endl;
    std::cout << "has ada: " << (grades.contains("ada") ? "yes" : "no") << std::endl;
    std::cout << "ada count: " << grades.count("ada") << std::endl;

    auto range = grades.equal_range("ada");
    for (auto it = range.first; it != range.second; ++it) {
        std::cout << it->first << ": " << it->second << std::endl;
    }

    std::cout << "all:";
    for (const auto& [name, score] : grades) {
        std::cout << " " << name << "=" << score;
    }
    std::cout << std::endl;

    std::size_t removed = grades.erase("bob");
    std::cout << "removed: " << removed << std::endl;
    std::cout << "size now: " << grades.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does std::multimap have no operator[]?`,
      choices: [
        `Keys are stored in a hash table with no order`,
        `The container forbids duplicate keys`,
        `equal_range is linear and cannot be used`,
        `A key may map to several values, so a single reference is ambiguous`,
      ],
      answer: 3,
      why: `Duplicates are the point of the container. equal_range returns the whole group instead of one slot.`,
    },
  },
  lib_unordered_set: {
    lede: `std::unordered_set stores unique keys in hash buckets, with average constant-time insert and lookup and a linear worst case when every key lands in one bucket.`,
    paragraphs: [
      `Iteration order is not the insertion order and it is not sorted. It depends on the hash, the bucket count, and the library. Do not write a test that expects a particular walk order. count for a set is 0 or 1. insert of a duplicate returns false in the pair and leaves the existing element in place. Rehash and reserve let you size the bucket array up front so a batch of inserts does not rehash repeatedly. A rehash invalidates iterators. References to elements stay valid across rehash.`,
      `The hash and the key equality predicate have to agree: if two keys compare equal, they must hash equal, or the container will miss elements. The default hash for the standard integer and string types already does this. A custom key type needs both std::hash and operator==, or explicit template arguments. Load factor is size divided by bucket count. max_load_factor is the threshold that triggers a rehash on insert. If you only need ordered unique keys, use set.`,
    ],
    points: [
      `Uniqueness is by key equality, not by sort order.`,
      `contains and count are the lookups that do not depend on walk order.`,
      `A rehash invalidates iterators and keeps element references valid.`,
      `Equal keys must produce equal hashes.`,
    ],
    modern: `C++20 adds unordered_set::contains. A transparent hash is optional and easy to get wrong: both the hash and the key_equal type need is_transparent, or find will not accept a different key type.`,
    code: `
#include <iostream>
#include <unordered_set>

int main() {
    std::unordered_set<int> ids{3, 1, 3, 2};
    ids.insert(4);
    auto result = ids.insert(1);

    std::cout << "size: " << ids.size() << std::endl;
    std::cout << "dup inserted: " << (result.second ? "yes" : "no") << std::endl;
    std::cout << "count 3: " << ids.count(3) << std::endl;
    std::cout << "has 4: " << (ids.contains(4) ? "yes" : "no") << std::endl;
    std::cout << "has 9: " << (ids.contains(9) ? "yes" : "no") << std::endl;

    int sum = 0;
    for (int id : ids) {
        sum += id;
    }
    std::cout << "sum: " << sum << std::endl;

    ids.erase(2);
    std::cout << "size after erase: " << ids.size() << std::endl;
    std::cout << "has 2: " << (ids.contains(2) ? "yes" : "no") << std::endl;
    std::cout << "buckets: " << (ids.bucket_count() > 0 ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `Which statement about std::unordered_set is correct?`,
      choices: [
        `Iteration order is sorted by operator<`,
        `A duplicate insert is ignored, and contains does not depend on order`,
        `References to elements are invalidated by every insert that does not rehash`,
        `count can return 4 when the same int was inserted four times`,
      ],
      answer: 1,
      why: `Keys are unique. Bucket iteration order is unspecified, so lookup goes through contains, count, or find.`,
    },
  },
  lib_unordered_map: {
    lede: `std::unordered_map pairs a unique key with a mapped value and places the pair in a hash bucket. Average lookup is constant time.`,
    paragraphs: [
      `operator[] has the same inserting behavior as map: a missing key default-constructs a mapped value. That is the wrong tool for a pure query, and it will not compile if the mapped type is not default-constructible. at throws std::out_of_range. find returns end() when the key is absent. contains returns bool and does not insert. emplace and try_emplace construct the mapped value in place. try_emplace does not touch your arguments when the key is already there, which is the one you want for move-only mapped types.`,
      `Print a looked-up value or a count, not a full dump that you treat as ordered. Two standard libraries, or two runs after a rehash, can walk the buckets differently. The sum of the mapped values is order-independent and is a fair check that every node was visited. Keep the hash and equality predicate consistent, and call reserve before a large batch if you need to protect iterators. References to elements remain valid on rehash. Iterators do not. Use map instead when the surrounding code needs keys in sorted order.`,
    ],
    points: [
      `operator[] inserts a default mapped value when the key is new.`,
      `contains, find, and at do not invent entries. at throws if the key is missing.`,
      `Bucket order is unspecified. Do not depend on it.`,
      `try_emplace avoids moving the mapped argument when the key already exists.`,
    ],
    modern: `C++20 unordered_map::contains is the non-inserting bool query. Transparent hashing is optional: you opt in by writing is_transparent on both the hash and the key equality functor, not by switching to C++20 alone.`,
    code: `
#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    std::unordered_map<std::string, int> ages;
    ages.insert({"ada", 36});
    ages.emplace("grace", 45);
    ages["linus"] = 55;
    ages["ada"] = 37;

    std::cout << "size: " << ages.size() << std::endl;
    std::cout << "ada: " << ages.at("ada") << std::endl;
    std::cout << "grace: " << ages.at("grace") << std::endl;
    std::cout << "has grace: " << (ages.contains("grace") ? "yes" : "no") << std::endl;
    std::cout << "has bob: " << (ages.contains("bob") ? "yes" : "no") << std::endl;
    std::cout << "grace count: " << ages.count("grace") << std::endl;

    int sum = 0;
    for (const auto& entry : ages) {
        sum += entry.second;
    }
    std::cout << "sum: " << sum << std::endl;

    ages.erase("linus");
    std::cout << "size after erase: " << ages.size() << std::endl;
    std::cout << "has linus: " << (ages.contains("linus") ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `Why should a demo of unordered_map print a looked-up value instead of relying on a for-loop dump?`,
      choices: [
        `unordered_map has no iterators`,
        `operator[] is ill-formed for std::string keys`,
        `The bucket walk order is unspecified, so a dump is not a stable sequence`,
        `contains was removed in C++20`,
      ],
      answer: 2,
      why: `Hash order is not part of the contract. at, find, contains, and an order-independent aggregate are the stable observations.`,
    },
  },
  lib_stack: {
    lede: `std::stack is a container adaptor with push, pop, and top. It does not expose iterators, and pop returns void.`,
    paragraphs: [
      `The default underlying container is std::deque. You can substitute std::vector or std::list as the second template argument if you have a reason to control the storage. The adaptor uses the back of that container as the top, so a stack built from a deque of 1, 2, 3 has top 3. push forwards to push_back. pop forwards to pop_back and deliberately returns nothing, because returning the old top by value would be another copy and an exception-safety trap. Read top, then pop.`,
      `There is no legal way to walk the elements through the public interface without removing them. If the algorithm needs a scan, the adaptor is the wrong type. Keep the deque or vector itself. Copying the stack and draining the copy is fine for a debug print, and it leaves the original alone. The destructor of a stack destroys the remaining elements. top and pop on an empty stack are undefined behavior. Check empty() first. size() reports how many elements are still pushed.`,
    ],
    points: [
      `Last in, first out. top is the most recently pushed element.`,
      `pop returns void. Read top before you pop.`,
      `The public interface has no iterators.`,
      `The default container is deque. vector and list are allowed substitutes.`,
    ],
    modern: `C++20 did not add iterators or contains to std::stack. If you need to walk every element, store a deque or vector and use std::ranges on that, because std::format can label the top value but the adaptor itself is unchanged.`,
    code: `
#include <deque>
#include <iostream>
#include <stack>

int main() {
    std::deque<int> seed{1, 2, 3};
    std::stack<int> values(seed);
    values.push(4);

    std::cout << "size: " << values.size() << std::endl;
    std::cout << "top: " << values.top() << std::endl;

    std::cout << "drain:";
    while (!values.empty()) {
        std::cout << " " << values.top();
        values.pop();
    }
    std::cout << std::endl;

    std::stack<int> fresh;
    fresh.push(10);
    fresh.push(20);
    std::cout << "fresh top: " << fresh.top() << std::endl;
    fresh.pop();
    std::cout << "fresh top after pop: " << fresh.top() << std::endl;
    std::cout << "fresh size: " << fresh.size() << std::endl;
    std::cout << "drained empty: " << (values.empty() ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::stack::pop return?`,
      choices: [
        `void. Read top, then pop`,
        `The removed element by value`,
        `An iterator to the new top`,
        `bool, false when the stack was empty`,
      ],
      answer: 0,
      why: `pop only removes. Returning the value as well would add a copy and complicate the exception guarantee.`,
    },
  },
  lib_queue: {
    lede: `std::queue is a first-in, first-out adaptor: you push at the back, pop from the front, and get no iterators.`,
    paragraphs: [
      `The default underlying container is std::deque, which makes both push_back and pop_front cheap. std::list also works. std::vector does not, because vector has no pop_front. front() is the element that will leave next. back() is the element most recently pushed. pop returns void, same contract as stack, so read front before you pop. empty() and size() are the only safe ways to know whether front is defined. Calling front or pop on an empty queue is undefined behavior.`,
      `A queue does not let you scan the waiting elements without removing them. That is acceptable for a work list and wrong for anything that needs to search the middle. If you need the middle, keep the deque and push or pop the ends yourself. The adaptor exists to make the restricted interface obvious at the type level: a function that takes std::queue cannot accidentally index the middle. Construction from an existing container copies that container. The front of the queue is the front of the deque, not the back.`,
    ],
    points: [
      `push adds at the back. front reads the element that has been waiting longest.`,
      `pop returns void and removes the front element.`,
      `vector cannot be the underlying container, because it has no pop_front.`,
      `There are no iterators and no operator[].`,
    ],
    modern: `C++20 leaves std::queue as an adaptor with no range interface, so use the underlying deque with std::ranges if you need a scan. std::erase is for sequence containers, not for this adaptor.`,
    code: `
#include <iostream>
#include <queue>

int main() {
    std::queue<int> jobs;
    jobs.push(10);
    jobs.push(20);
    jobs.push(30);

    std::cout << "size: " << jobs.size() << std::endl;
    std::cout << "front: " << jobs.front() << std::endl;
    std::cout << "back: " << jobs.back() << std::endl;

    std::cout << "drain:";
    while (!jobs.empty()) {
        std::cout << " " << jobs.front();
        jobs.pop();
    }
    std::cout << std::endl;

    jobs.push(40);
    jobs.push(50);
    std::cout << "front again: " << jobs.front() << std::endl;
    jobs.pop();
    std::cout << "front after pop: " << jobs.front() << std::endl;
    std::cout << "size now: " << jobs.size() << std::endl;
    std::cout << "empty: " << (jobs.empty() ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `Which container is not a valid underlying container for std::queue?`,
      choices: [
        `std::deque`,
        `std::list`,
        `A custom container with push_back, pop_front, front, and back`,
        `std::vector`,
      ],
      answer: 3,
      why: `queue needs pop_front. vector only pops at the back, so it does not meet the adaptor requirements.`,
    },
  },
  lib_priority_queue: {
    lede: `std::priority_queue keeps a heap, not a sorted sequence. top is the largest element under the comparator, and there are no iterators.`,
    paragraphs: [
      `The default container is std::vector and the default comparator is std::less<T>, which produces a max-heap. top() is then the greatest element. pop removes that element and restores the heap. Neither operation sorts the underlying vector into order, so you cannot walk the vector and expect sorted output even if you could see it. push is logarithmic. top is constant. Building a heap from an existing range is linear if you use the range constructor, which is cheaper than pushing one element at a time.`,
      `Pass std::greater<T> as the comparator when you want top to be the smallest element. The comparator means "which element has lower priority," matching the heap algorithms, and that naming trips people. std::greater makes the smallest value win. Do not use a priority_queue when you need to erase an arbitrary waiting element or update a priority in place. The adaptor cannot do either. Use a set, or a heap you manage with the algorithms in <algorithm>, when the priority of an existing item changes.`,
    ],
    points: [
      `top is the extreme element, not the first one you pushed.`,
      `The default is a max-heap. std::greater<T> makes a min-heap.`,
      `pop returns void. Read top, then pop.`,
      `There is no find, no iterators, and no decrease-key.`,
    ],
    modern: `C++20 ranges do not turn a priority_queue into a sorted view. If you need random access to the heap, call std::ranges::make_heap on a vector and keep that vector, because the adaptor stays a restricted max-heap interface.`,
    code: `
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int> high;
    high.push(3);
    high.push(9);
    high.push(1);
    high.push(7);

    std::cout << "size: " << high.size() << std::endl;
    std::cout << "high drain:";
    while (!high.empty()) {
        std::cout << " " << high.top();
        high.pop();
    }
    std::cout << std::endl;

    std::priority_queue<int, std::vector<int>, std::greater<int>> low;
    low.push(3);
    low.push(9);
    low.push(1);
    low.push(7);

    std::cout << "low drain:";
    while (!low.empty()) {
        std::cout << " " << low.top();
        low.pop();
    }
    std::cout << std::endl;
    std::cout << "high empty: " << (high.empty() ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `With the default comparator, what does std::priority_queue::top return?`,
      choices: [
        `The first element that was pushed`,
        `The greatest element currently in the heap`,
        `The smallest element currently in the heap`,
        `An iterator to a fully sorted vector`,
      ],
      answer: 1,
      why: `std::less builds a max-heap. top is the largest element. std::greater is what you pass for a min-heap.`,
    },
  },
  lib_algorithm: {
    lede: `The <algorithm> header is a set of function templates that operate on iterator pairs. sort, find_if, and count_if cover the three jobs you do most often on a vector.`,
    paragraphs: [
      `sort requires random-access iterators and orders the half-open range with operator< by default. It is not stable: equal elements may change relative order. stable_sort keeps that order and may allocate. find_if returns the first iterator for which the predicate is true, or end if none match. Dereferencing that end iterator is undefined, so compare before you read. count_if returns how many elements satisfy the predicate. None of these functions know about the container. They only see the iterators you pass.`,
      `A predicate should not modify the element unless the algorithm says it may. find_if and count_if take the predicate by value, so a copy is possible and a reference capture in a lambda is the way to accumulate state. After sort, binary_search, lower_bound, and equal_range are legal and logarithmic. They are not legal on an unsorted range: the search would be wrong, not merely slow. Erase of elements found by these algorithms is a separate step. The algorithm itself does not resize the vector.`,
    ],
    points: [
      `sort rearranges a random-access range and is not stable.`,
      `find_if returns an iterator. Check it against end before dereferencing.`,
      `count_if returns a count, not an iterator.`,
      `The algorithms do not allocate a new container and do not erase elements.`,
    ],
    modern: `C++20 std::ranges::sort, std::ranges::find_if, and std::ranges::count_if take the range directly and accept a projection, so you stop writing begin and end at every call. std::erase_if is the removing counterpart and lives beside the algorithms, not inside them.`,
    code: `
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums{4, 1, 3, 8, 2, 8};
    std::sort(nums.begin(), nums.end());

    std::cout << "sorted:";
    for (int value : nums) {
        std::cout << " " << value;
    }
    std::cout << std::endl;

    auto above = std::find_if(nums.begin(), nums.end(), [](int value) {
        return value > 3;
    });
    if (above != nums.end()) {
        std::cout << "first above 3: " << *above << std::endl;
    }

    const int big = static_cast<int>(std::count_if(
        nums.begin(), nums.end(), [](int value) { return value >= 3; }));
    std::cout << "count at least 3: " << big << std::endl;

    const bool has_eight = std::binary_search(nums.begin(), nums.end(), 8);
    std::cout << "has 8: " << (has_eight ? "yes" : "no") << std::endl;
    std::cout << "front: " << nums.front() << std::endl;
    std::cout << "back: " << nums.back() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::find_if return when no element matches?`,
      choices: [
        `A default-constructed element`,
        `Zero`,
        `The end iterator of the range`,
        `std::nullopt`,
      ],
      answer: 2,
      why: `find_if speaks in iterators. end means not found. Dereferencing it is undefined behavior.`,
    },
  },
  lib_numeric: {
    lede: `The <numeric> header holds the numeric folds. std::accumulate walks a range with a binary operation, and std::iota fills a range with a rising sequence.`,
    paragraphs: [
      `accumulate starts from the initial value you pass and repeatedly applies the operation. The default operation is addition. The type of the result is the type of the initial value, not the type of the elements. Passing 0 to a range of doubles truncates each addition to int. Pass 0.0 when you want a floating sum. The operation is applied left to right and is not required to be associative. The range is half-open, and an empty range returns the initial value unchanged.`,
      `iota writes start, then start + 1, then start + 2, and so on, through the output iterators. It assigns. It does not push. The destination must already have the right size, which is why the usual pattern is to construct the vector with a count and then fill it. iota is the right way to build an index buffer. A hand-written loop is easier to get off by one, and neither algorithm allocates.`,
    ],
    points: [
      `The initial value of accumulate decides the result type.`,
      `An empty range returns that initial value and does not call the operation.`,
      `iota assigns into an existing range. It does not grow the container.`,
      `The default accumulate operation is left-to-right addition.`,
    ],
    modern: `C++17 std::reduce is the parallel-friendly sum and may reassociate, unlike accumulate, while C++23 std::ranges::fold_left is the ranges version of the left fold. iota itself is unchanged.`,
    code: `
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> nums(5);
    std::iota(nums.begin(), nums.end(), 1);

    std::cout << "filled:";
    for (int value : nums) {
        std::cout << " " << value;
    }
    std::cout << std::endl;

    const int sum = std::accumulate(nums.begin(), nums.end(), 0);
    const int product = std::accumulate(
        nums.begin(), nums.end(), 1, [](int acc, int value) { return acc * value; });
    std::cout << "sum: " << sum << std::endl;
    std::cout << "product: " << product << std::endl;

    std::vector<int> shifted(4);
    std::iota(shifted.begin(), shifted.end(), 10);
    const int shifted_sum = std::accumulate(shifted.begin(), shifted.end(), 0);
    std::cout << "shifted sum: " << shifted_sum << std::endl;
    std::cout << "shifted front: " << shifted.front() << std::endl;
    std::cout << "shifted back: " << shifted.back() << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does std::accumulate(values.begin(), values.end(), 0) drop the fraction of a double element?`,
      choices: [
        `The initial value is int, so each step is computed as int`,
        `accumulate only accepts integer ranges`,
        `iota has already truncated the elements`,
        `The algorithm always returns float`,
      ],
      answer: 0,
      why: `The result type follows the initial value. Pass 0.0 if the sum must stay floating point.`,
    },
  },
  lib_iterator: {
    lede: `The <iterator> header supplies iterator adaptors and the free functions begin and end. std::back_inserter turns push_back into an output iterator.`,
    paragraphs: [
      `std::begin and std::end call the container members, and they also work on a built-in array, where member begin does not exist. Prefer them when the code is generic. On a concrete vector, the member functions are fine and do the same thing. The pair is half-open: begin points at the first element, end points one past the last, and an empty container has begin equal to end. std::distance counts the steps between two iterators. For random-access iterators that count is constant time. For a list it is a walk.`,
      `std::back_inserter(container) returns an iterator whose assignment calls push_back. std::copy into that iterator grows the destination instead of writing off the end. The destination does not need to be pre-sized, which is the opposite of iota. front_inserter requires push_front, so it works on deque and list and not on vector. inserter calls insert at a chosen position. These adaptors are how algorithms that only know how to assign can still grow a container. They do not change the algorithm. They change what assignment means.`,
    ],
    points: [
      `std::begin and std::end work for containers and for built-in arrays.`,
      `end is one past the last element, not the last element.`,
      `back_inserter grows a container by calling push_back on assignment.`,
      `front_inserter needs push_front, so vector cannot use it.`,
    ],
    modern: `C++20 ranges use std::ranges::begin and std::ranges::end, which respect a borrowed range and reject a temporary that would dangle. std::back_inserter is still the adaptor you pass when an algorithm must push_back into a vector, and std::span is a view, not an inserter.`,
    code: `
#include <algorithm>
#include <iostream>
#include <iterator>
#include <vector>

int main() {
    std::vector<int> source{1, 2, 3};
    std::vector<int> dest;

    for (auto it = std::begin(source); it != std::end(source); ++it) {
        std::cout << "src: " << *it << std::endl;
    }

    std::copy(std::begin(source), std::end(source), std::back_inserter(dest));
    dest.push_back(4);

    std::cout << "dst:";
    for (auto it = std::begin(dest); it != std::end(dest); ++it) {
        std::cout << " " << *it;
    }
    std::cout << std::endl;

    std::vector<int> more;
    std::copy(std::begin(dest), std::end(dest), std::back_inserter(more));
    std::cout << "more size: " << more.size() << std::endl;
    std::cout << "more back: " << more.back() << std::endl;
    std::cout << "distance: " << std::distance(std::begin(more), std::end(more)) << std::endl;
    return 0;
}
`,
    check: {
      q: `What does assignment through a std::back_inserter do?`,
      choices: [
        `It writes through operator[] and requires the vector to be pre-sized`,
        `It calls push_back on the destination container`,
        `It inserts at the front of a vector`,
        `It returns the distance between begin and end`,
      ],
      answer: 1,
      why: `back_inserter is an output iterator whose assignment is push_back. The destination grows as the algorithm writes.`,
    },
  },
  lib_functional: {
    lede: `std::function is a type-erased wrapper for a callable with a fixed signature. A lambda is the thing you usually store in it.`,
    paragraphs: [
      `The wrapper can hold a function pointer, a lambda, or a function object, as long as the call signature matches and the target is copyable. Construction may allocate if the target does not fit in the small buffer. That allocation and the indirect call are the cost of hiding the concrete type. operator bool is false for an empty std::function, and calling an empty one throws std::bad_function_call. Assigning a new target replaces the old one and destroys it. Copying the wrapper copies the target.`,
      `Use std::function at an API boundary where the caller picks the behavior and the callee cannot be a template. Do not use it inside a tight loop that could have been a template parameter or a direct lambda. A lambda that captures a move-only type is not copyable, so it will not fit in std::function. Keep that lambda as auto, or use a newer move-only wrapper. The header also contains reference_wrapper, which is what std::ref returns when a std::thread must see a real reference instead of a copy.`,
    ],
    points: [
      `std::function erases the callable type and may allocate.`,
      `Calling an empty std::function throws std::bad_function_call.`,
      `The target must be copyable. A move-only lambda will not fit.`,
      `A concrete lambda or a function template is cheaper when the type can stay visible.`,
    ],
    modern: `std::bind is outdated: prefer a lambda, and use C++20 std::bind_front only when you want partial application without writing the call. C++23 std::move_only_function accepts move-only targets that std::function rejects.`,
    code: `
#include <functional>
#include <iostream>

int add(int left, int right) {
    return left + right;
}

int main() {
    std::function<int(int, int)> op = [](int left, int right) {
        return left * right;
    };
    std::cout << "mul: " << op(6, 7) << std::endl;

    op = add;
    std::cout << "add: " << op(6, 7) << std::endl;

    std::function<int(int)> scaled = [op](int value) {
        return op(value, 3);
    };
    std::cout << "scaled: " << scaled(5) << std::endl;

    const auto direct = [](int value) { return value + 1; };
    std::cout << "direct: " << direct(10) << std::endl;
    std::cout << "stored: " << (static_cast<bool>(op) ? "yes" : "no") << std::endl;

    std::function<int(int, int)> empty;
    std::cout << "empty: " << (static_cast<bool>(empty) ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `What happens if you call a default-constructed std::function?`,
      choices: [
        `It returns zero`,
        `It invokes the last lambda in the translation unit`,
        `It is a compile error because std::function cannot be empty`,
        `It throws std::bad_function_call`,
      ],
      answer: 3,
      why: `An empty std::function has no target. The call is well-formed and fails at run time with std::bad_function_call.`,
    },
  },
  lib_utility: {
    lede: `The <utility> header holds std::pair, std::move, and std::swap: pair is the two-field record, move is a cast, and swap exchanges values.`,
    paragraphs: [
      `std::pair<A, B> stores first and second. Structured bindings name those fields without calling std::get. make_pair deduces the types, and it decays array bounds the way function-argument deduction does, so prefer an explicit pair or a class when the types matter. Relational operators compare first, then second. A pair of references is legal and is what some tie-style code uses. Returning a pair is a normal way to hand back a value and a status when std::optional is not expressive enough.`,
      `std::move does not move anything. It casts an lvalue to an rvalue reference so that an overload taking T&& can be selected. The actual move is the constructor or assignment that steals the resources. After that constructor runs, the source is valid but unspecified. Do not read its contents unless the type documents the moved-from state. std::swap exchanges two objects and is what you call directly. Types that own resources should provide a member swap or a specialized swap so the generic algorithm does not fall back to three moves.`,
    ],
    points: [
      `pair holds first and second. Comparison is lexicographical.`,
      `std::move is a cast to an rvalue reference, not a function that relocates bytes.`,
      `A moved-from object is valid and unspecified unless the type says more.`,
      `std::swap exchanges two values and should be specialized for resource-owning types.`,
    ],
    modern: `C++17 structured bindings unpack a pair without std::get. C++23 adds std::forward_like and std::unreachable in this header, while std::move itself is still only the cast it was in C++11.`,
    code: `
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::pair<std::string, int> item{"bolt", 4};
    std::cout << "key: " << item.first << std::endl;
    std::cout << "value: " << item.second << std::endl;

    const auto made = std::make_pair(std::string("nut"), 9);
    std::cout << "made key: " << made.first << std::endl;
    std::cout << "made value: " << made.second << std::endl;

    std::string left = "left";
    std::string right = "right";
    std::swap(left, right);
    std::cout << "left: " << left << std::endl;
    std::cout << "right: " << right << std::endl;

    std::vector<int> source{1, 2, 3};
    std::vector<int> taken = std::move(source);
    std::cout << "taken:";
    for (int value : taken) {
        std::cout << " " << value;
    }
    std::cout << std::endl;
    std::cout << "taken size: " << taken.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::move actually do?`,
      choices: [
        `It deallocates the object and sets the address to null`,
        `It swaps the object with a default-constructed temporary`,
        `It casts the argument to an rvalue reference so a move constructor can run`,
        `It deep-copies the object and clears the source as a guaranteed empty state`,
      ],
      answer: 2,
      why: `std::move is a cast. The constructor or assignment that takes the rvalue is what transfers the resources.`,
    },
  },
  lib_tuple: {
    lede: `std::tuple stores a fixed list of values of possibly different types. You pull them out with std::get or with a structured binding.`,
    paragraphs: [
      `std::get<I> is a compile-time index. A bad index is a compile error, not an exception. std::get<T> works when that type appears exactly once. If two fields share a type, the type form is ambiguous and you must use the index. tuple_size and tuple_element are the traits generic code uses to walk the fields. std::make_tuple decays types the way make_pair does. std::tie binds references so you can unpack into existing variables. std::ignore is the sink for a field you do not want to name.`,
      `A structured binding auto [a, b, c] = row copies the fields when you bind by value, and auto& [a, b, c] = row refers to the tuple elements. Updating the tuple after a by-value binding does not change the copies. Prefer a named struct when the fields have meaning that an index would hide. Prefer a tuple when the function is generic, when you are forwarding a pack, or when the values are an ephemeral return. std::apply calls a callable with the tuple elements as separate arguments.`,
    ],
    points: [
      `std::get<I> selects a field by compile-time index.`,
      `std::get<T> requires the type to appear exactly once.`,
      `A by-value structured binding copies. A reference binding aliases the tuple.`,
      `Prefer a named struct when a reader needs field names.`,
    ],
    modern: `Structured bindings, from C++17, are the readable alternative to std::get when you are unpacking once. C++23 adds a std::format formatter for tuple and pair, but library support varies, so print the fields yourself when the output must be portable.`,
    code: `
#include <iostream>
#include <string>
#include <tuple>

int main() {
    std::tuple<std::string, int, double> row{"ada", 36, 1.5};
    std::cout << "get0: " << std::get<0>(row) << std::endl;
    std::cout << "get1: " << std::get<1>(row) << std::endl;
    std::cout << "get2: " << std::get<2>(row) << std::endl;

    auto [name, age, score] = row;
    std::cout << "name: " << name << std::endl;
    std::cout << "age: " << age << std::endl;
    std::cout << "score: " << score << std::endl;

    std::get<1>(row) = 37;
    std::cout << "updated age: " << std::get<int>(row) << std::endl;
    std::cout << "bound age: " << age << std::endl;
    std::tuple<int, int> edges{4, 5};
    std::cout << "edge sum: " << (std::get<0>(edges) + std::get<1>(edges)) << std::endl;
    std::cout << "edge0: " << std::get<0>(edges) << std::endl;
    std::cout << "edge1: " << std::get<1>(edges) << std::endl;
    std::cout << "size: " << std::tuple_size<decltype(row)>::value << std::endl;
    return 0;
}
`,
    check: {
      q: `When does std::get<T>(tuple) fail to compile?`,
      choices: [
        `When T occurs more than once in the tuple`,
        `When the index is a runtime variable`,
        `When the tuple has exactly one field`,
        `When you also use a structured binding in the same function`,
      ],
      answer: 0,
      why: `The type form of std::get requires a unique type. Duplicate types are ambiguous, so you use the index form.`,
    },
  },
  lib_memory: {
    lede: `The <memory> header supplies unique_ptr and shared_ptr. make_unique and make_shared construct the object and the smart pointer together.`,
    paragraphs: [
      `unique_ptr owns one object and is not copyable. Moving it transfers ownership and leaves the source empty. The destructor deletes the object, which is why a unique_ptr member replaces a destructor that calls delete. The default deleter uses delete. An array form, unique_ptr<T[]>, uses delete[]. Do not mix them. make_unique is exception-safe: the allocation and the constructor happen inside the function, so a later exception cannot leak the raw pointer the way new T followed by a separate unique_ptr construction can if something throws in between.`,
      `shared_ptr keeps a control block with a use count. Copying the pointer increments the count. Destroying it decrements. The object is deleted when the count hits zero. make_shared allocates the object and the control block together. A second shared_ptr built from the raw get() pointer does not join that count and will double-delete. Copy the shared_ptr, or use the aliasing constructor, instead. weak_ptr observes the object without keeping it alive. Lock it to get a shared_ptr, and treat an empty result as "already destroyed."`,
    ],
    points: [
      `unique_ptr is move-only. Its destructor deletes the owned object.`,
      `make_unique constructs the object and wraps it in one step.`,
      `shared_ptr deletes the object when the last owner goes away.`,
      `Do not build a second shared_ptr from the raw pointer returned by get().`,
    ],
    modern: `make_unique has been in the library since C++14. C++20 adds std::make_unique_for_overwrite, which default-initializes, and it makes std::atomic<std::shared_ptr<T>> a real atomic specialization instead of the old free-function interface.`,
    code: `
#include <iostream>
#include <memory>
#include <string>

struct Node {
    std::string name;
    explicit Node(std::string value) : name(std::move(value)) {
        std::cout << "ctor: " << name << std::endl;
    }
    ~Node() {
        std::cout << "dtor: " << name << std::endl;
    }
};

int main() {
    auto unique = std::make_unique<Node>("solo");
    std::cout << "unique: " << unique->name << std::endl;

    std::shared_ptr<Node> shared = std::make_shared<Node>("team");
    std::cout << "use: " << shared.use_count() << std::endl;
    {
        std::shared_ptr<Node> alias = shared;
        std::cout << "use inside: " << shared.use_count() << std::endl;
        std::cout << "alias: " << alias->name << std::endl;
    }
    std::cout << "use after: " << shared.use_count() << std::endl;

    unique.reset();
    std::cout << "unique null: " << (unique ? "no" : "yes") << std::endl;
    shared.reset();
    std::cout << "shared null: " << (shared ? "no" : "yes") << std::endl;
    return 0;
}
`,
    check: {
      q: `What is wrong with constructing a second std::shared_ptr from ptr.get()?`,
      choices: [
        `get() returns a reference, not a pointer`,
        `The new shared_ptr does not share the control block, so both will delete the object`,
        `unique_ptr and shared_ptr cannot point at the same type`,
        `make_shared forbids any later copy of the shared_ptr`,
      ],
      answer: 1,
      why: `The control block is what makes ownership shared. A raw pointer has no control block, so the second owner deletes independently.`,
    },
  },
  lib_bitset: {
    lede: `std::bitset<N> stores a fixed number of bits inside the object. Index 0 is the least significant bit, which is the rightmost bit when you print it.`,
    paragraphs: [
      `The size is a compile-time constant, like std::array, so the object does not allocate and it does not grow. set(i) turns bit i on, reset(i) turns it off, and flip(i) toggles it. test(i) returns the bit as bool and throws std::out_of_range when i is past N. count() returns how many bits are on. The stream inserter prints every bit, with index N - 1 on the left and index 0 on the right. to_string returns that same text as a std::string of characters 0 and 1.`,
      `You can construct a bitset from an unsigned long or from a string of the characters 0 and 1. The string constructor throws std::invalid_argument if it sees any other character. This is the right tool for a small flag word you want to print and name by index. It is the wrong tool for a sparse set of integer ids, where unordered_set or a dynamic bit vector belongs. bitset is not a container of bool and it does not give you bool&.`,
    ],
    points: [
      `N is compile-time. The bits live inside the object.`,
      `Index 0 is the least significant bit, printed on the right.`,
      `test throws on an out-of-range index. set and reset do too.`,
      `to_string returns characters 0 and 1. The stream prints the same pattern.`,
    ],
    modern: `std::bitset did not become a range of bits in C++20, so ranges algorithms do not walk it. For an unsigned integer, C++20 <bit> supplies std::popcount and std::rotl when you do not need a named, printable bit container.`,
    code: `
#include <bitset>
#include <iostream>
#include <string>

int main() {
    std::bitset<8> flags;
    flags.set(0);
    flags.set(3);
    flags.set(7);
    std::cout << "bits: " << flags << std::endl;

    const std::string text = flags.to_string();
    std::cout << "text: " << text << std::endl;
    std::cout << "count: " << flags.count() << std::endl;
    std::cout << "test 3: " << (flags.test(3) ? "yes" : "no") << std::endl;

    flags.reset(0);
    flags.flip(1);
    std::cout << "after: " << flags << std::endl;
    std::cout << "count now: " << flags.count() << std::endl;
    std::cout << "any: " << (flags.any() ? "yes" : "no") << std::endl;
    std::cout << "none: " << (flags.none() ? "yes" : "no") << std::endl;
    std::cout << "all: " << (flags.all() ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `Where does bit 0 appear when you print a std::bitset?`,
      choices: [
        `It is omitted from the output`,
        `It is the leftmost character`,
        `It is the rightmost character, because it is the least significant bit`,
        `It is printed as the decimal value of the whole set`,
      ],
      answer: 2,
      why: `The inserter prints index N - 1 on the left and index 0 on the right. to_string uses the same order.`,
    },
  },
  lib_complex: {
    lede: `std::complex<T> stores a real part and an imaginary part. The arithmetic operators follow complex arithmetic, and std::abs returns the modulus.`,
    paragraphs: [
      `The template argument is the floating type, almost always float, double, or long double. real() and imag() return the components. The binary operators +, -, *, and / are overloaded, and so is multiplication by a scalar. Equality compares both components. The free functions abs, arg, norm, conj, and polar live in the same header. abs is the Euclidean length, so abs of 3 + 4i is 5. norm is the square of that length and avoids the square root when you only need to compare magnitudes.`,
      `Do not test floating components with exact equality after a chain of operations if the values are not small integers. The sample below uses values that land on integers so the output is readable. A complex number is not a container and it is not a two-element tuple, though you can think of it as one. There is no iterator. Do not use it as a general pair type. std::pair and a named struct are clearer when the two numbers are not a complex value.`,
    ],
    points: [
      `real() and imag() are the two components.`,
      `std::abs returns the modulus, not the absolute value of each part.`,
      `std::conj flips the sign of the imaginary part.`,
      `The component type should be a floating type.`,
    ],
    modern: `C++14 complex literals such as 3.0 + 4.0i live in std::literals::complex_literals and still compile as C++20. std::format has no standard formatter for std::complex in C++20, so print real() and imag() when the line must be labeled.`,
    code: `
#include <complex>
#include <iostream>

int main() {
    const std::complex<double> left(3.0, 4.0);
    const std::complex<double> right(1.0, -2.0);
    const std::complex<double> sum = left + right;
    const std::complex<double> product = left * right;

    std::cout << "sum real: " << sum.real() << std::endl;
    std::cout << "sum imag: " << sum.imag() << std::endl;
    std::cout << "abs: " << std::abs(left) << std::endl;
    std::cout << "prod real: " << product.real() << std::endl;
    std::cout << "prod imag: " << product.imag() << std::endl;

    const std::complex<double> scaled = left * 2.0;
    std::cout << "scaled real: " << scaled.real() << std::endl;
    std::cout << "scaled imag: " << scaled.imag() << std::endl;
    std::cout << "conj imag: " << std::conj(left).imag() << std::endl;
    std::cout << "left real: " << left.real() << std::endl;
    std::cout << "left imag: " << left.imag() << std::endl;
    std::cout << "right real: " << right.real() << std::endl;
    std::cout << "right imag: " << right.imag() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::abs return for a std::complex<double>?`,
      choices: [
        `The real part only`,
        `The imaginary part with its sign removed`,
        `A complex number with both parts made positive`,
        `The modulus, which is the Euclidean length of the two components`,
      ],
      answer: 3,
      why: `abs(complex) is sqrt(real^2 + imag^2). For 3 + 4i that length is 5.`,
    },
  },
  lib_regex: {
    lede: `std::regex compiles a pattern: regex_search reports whether any substring matches, and regex_match reports whether the entire string matches.`,
    paragraphs: [
      `The default grammar is ECMAScript. A pattern that is ill-formed throws std::regex_error at construction, not at the search. regex_search fills an std::smatch when you pass one. match.str() is the matched text, prefix() is the unmatched head, and suffix() is the unmatched tail. The match object holds iterators into the string you searched, so do not use it after that string dies or is mutated. Searching a temporary std::string and then reading the match is a dangling use. Keep the string alive.`,
      `A character class written as [0-9] matches a digit without an escape sequence. Alternation is the | operator, so cat|dog matches either word as a substring. That is search, not match: regex_search succeeds on a longer sentence, while regex_match fails unless the whole string is the pattern. Prefer a specific algorithm when the job is a fixed substring. regex construction is comparatively expensive. Compile the regex once and reuse it. Do not construct it on every line of a file loop.`,
    ],
    points: [
      `regex_search finds a substring. regex_match must consume the whole string.`,
      `A bad pattern throws std::regex_error when the regex is constructed.`,
      `smatch iterators point into the searched string. Keep that string alive.`,
      `Build the std::regex once and reuse it.`,
    ],
    modern: `C++20 did not replace std::regex, and for a plain substring test C++23 std::string::contains is cheaper and does not compile a pattern. Keep patterns free of escapes when a character class such as [0-9] already says what you mean.`,
    code: `
#include <iostream>
#include <regex>
#include <string>

int main() {
    const std::string text = "room 12 and hall 7";
    const std::regex number("[0-9]+");
    std::smatch match;
    if (std::regex_search(text, match, number)) {
        std::cout << "found: " << match.str() << std::endl;
        std::cout << "prefix: " << match.prefix() << std::endl;
        std::cout << "suffix: " << match.suffix() << std::endl;
    } else {
        std::cout << "found: none" << std::endl;
    }

    const std::string animals = "the cat sat";
    const std::regex pet("cat|dog");
    std::cout << "pet: " << (std::regex_search(animals, pet) ? "yes" : "no") << std::endl;

    const std::string bare = "the bird sat";
    std::cout << "other pet: " << (std::regex_search(bare, pet) ? "yes" : "no") << std::endl;

    const std::regex whole("room [0-9]+ and hall [0-9]+");
    std::cout << "full: " << (std::regex_match(text, whole) ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `How does std::regex_search differ from std::regex_match?`,
      choices: [
        `regex_search succeeds when any substring matches. regex_match must match the entire string`,
        `regex_search is ill-formed in C++20 and regex_match replaced it`,
        `regex_match ignores the pattern and compares string lengths`,
        `regex_search throws if the match is only a substring`,
      ],
      answer: 0,
      why: `search looks for a match anywhere. match anchors the pattern to the whole input.`,
    },
  },
  lib_limits: {
    lede: `std::numeric_limits<T> answers questions about a numeric type that you should not hard-code. max() is the largest finite value of that type.`,
    paragraphs: [
      `The template is specialized for the arithmetic types, including bool, the character types, and the floating types. max() for int is the largest positive int. min() for a signed integer is the most negative value, not the smallest positive value. lowest() is the most negative finite value for every type, which matches min() for integers and differs for floating types, where min() is the smallest positive normalized value. digits is the number of radix digits, excluding the sign,. is_signed and is_integer are the predicates generic code branches on.`,
      `Use these queries in static_assert and in overflow checks. Writing 2147483647 assumes a 32-bit int and hides the intent. numeric_limits<int>::max() says what you mean and follows the platform. The members are constexpr, so they are usable in a constant expression. Floating epsilon() is the gap between 1 and the next representable value, which is the right tolerance ingredient and the wrong tolerance for values far from 1. Query the type you actually compute with. The limits of int say nothing about long if you later widen the variable.`,
    ],
    points: [
      `max() is the largest finite value. For int that is the upper bound.`,
      `min() on a signed integer is the most negative value.`,
      `digits for a 32-bit signed int is 31, not 32.`,
      `The members are constexpr and belong in static_assert as well as in output.`,
    ],
    modern: `numeric_limits remains the portable query in C++20 and C++23. Pair it with <bit> operations such as std::countl_zero when the question is about the representation, and print the value with std::format if you want the label and the number in one string.`,
    code: `
#include <iostream>
#include <limits>

int main() {
    std::cout << "int max: " << std::numeric_limits<int>::max() << std::endl;
    std::cout << "int min: " << std::numeric_limits<int>::min() << std::endl;
    std::cout << "int lowest: " << std::numeric_limits<int>::lowest() << std::endl;
    std::cout << "int digits: " << std::numeric_limits<int>::digits << std::endl;
    std::cout << "int signed: "
              << (std::numeric_limits<int>::is_signed ? "yes" : "no") << std::endl;
    std::cout << "int integer: "
              << (std::numeric_limits<int>::is_integer ? "yes" : "no") << std::endl;
    std::cout << "uint max: " << std::numeric_limits<unsigned int>::max() << std::endl;
    std::cout << "short max: " << std::numeric_limits<short>::max() << std::endl;
    std::cout << "float digits: " << std::numeric_limits<float>::digits << std::endl;
    std::cout << "double digits: " << std::numeric_limits<double>::digits << std::endl;
    std::cout << "char bits: " << std::numeric_limits<unsigned char>::digits << std::endl;
    std::cout << "bool max: " << std::numeric_limits<bool>::max() << std::endl;
    std::cout << "ll max: " << std::numeric_limits<long long>::max() << std::endl;
    std::cout << "ull max: " << std::numeric_limits<unsigned long long>::max() << std::endl;
    std::cout << "schar min: " << static_cast<int>(std::numeric_limits<signed char>::min()) << std::endl;
    std::cout << "int radix: " << std::numeric_limits<int>::radix << std::endl;
    std::cout << "float radix: " << std::numeric_limits<float>::radix << std::endl;
    return 0;
}
`,
    check: {
      q: `What does std::numeric_limits<int>::digits count?`,
      choices: [
        `The number of decimal digits in max(), including the sign`,
        `The radix digits of the value, excluding the sign bit`,
        `The size of int in bytes`,
        `The number of bits in a pointer`,
      ],
      answer: 1,
      why: `digits is the number of value bits in the radix. A 32-bit two's-complement int has 31.`,
    },
  },
  lib_locale: {
    lede: `A std::locale packages the conversion and punctuation rules streams use. std::locale::classic() is the "C" locale, and it is always available.`,
    paragraphs: [
      `The classic locale does not insert grouping characters and it uses a period as the decimal point. Its name() is the string C. Streams start out imbued with the global locale, which begins as the classic locale unless the program has replaced it. imbue replaces the locale on that stream only. It does not change std::cin, other streams, or the C locale used by printf. getloc() reports what the stream is using now. Facets inside the locale do the actual work: numpunct, moneypunct, ctype, and the rest.`,
      `A named locale such as a national UTF-8 locale is not guaranteed to be installed. The constructor throws std::runtime_error when the name is unknown, and that failure depends on the machine, not on your source. Do not call it in a portable demo. classic() cannot fail for that reason. If you need the classic rules for one print and the previous locale afterward, copy getloc(), imbue classic, print, and imbue the copy back. std::locale::global changes the default for streams constructed later. It is process-wide state. Avoid it in a library.`,
    ],
    points: [
      `std::locale::classic() is the C locale and its name is C.`,
      `imbue affects that stream. It does not retarget every stream.`,
      `A named locale can throw if the operating system does not provide it.`,
      `Do not call locale::global from library code. It is process-wide.`,
    ],
    modern: `Prefer classic() when a log line must be stable, because C++20 std::format ignores the stream locale unless you pass a locale argument. Named locales remain a portability hazard.`,
    code: `
#include <iostream>
#include <locale>

int main() {
    const std::locale classic = std::locale::classic();
    std::cout << "classic: " << classic.name() << std::endl;

    const std::locale previous = std::cout.getloc();
    std::cout.imbue(classic);
    std::cout << "stream: " << std::cout.getloc().name() << std::endl;

    const double amount = 1000.5;
    std::cout << "amount: " << amount << std::endl;

    std::cout.imbue(previous);
    std::cout << "restored: " << std::cout.getloc().name() << std::endl;
    std::cout << "classic again: " << std::locale::classic().name() << std::endl;
    const int whole = 42;
    std::cout << "whole: " << whole << std::endl;
    std::cout << "is C: " << (classic.name() == "C" ? "yes" : "no") << std::endl;
    std::cout << "was classic: " << (std::cout.getloc() == classic ? "yes" : "no") << std::endl;
    std::cout.imbue(classic);
    std::cout << "reimbued: " << std::cout.getloc().name() << std::endl;
    std::cout << "amount again: " << amount << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does this lesson call std::locale::classic() instead of constructing a named locale?`,
      choices: [
        `classic() enables wide-character translation that named locales cannot`,
        `A named locale changes the language standard to C++98`,
        `A named locale throws when that name is not installed, and classic() does not depend on an install`,
        `imbue accepts only the classic locale`,
      ],
      answer: 2,
      why: `classic() is required to exist and names the C locale. A string such as a national UTF-8 name is an operating-system facility.`,
    },
  },
  lib_exception: {
    lede: `std::exception is the base of the standard exception hierarchy. what() returns a C string that describes the failure, and you catch it by const reference.`,
    paragraphs: [
      `The virtual destructor is what makes a polymorphic catch legal. what() is virtual, const, and noexcept. A derived class overrides it to return a stable message. Catching by value slices the object and can drop the derived what(). Catch the most derived type you can handle first, then the base. A catch of std::exception does not catch types that do not derive from it, and it does not catch a throw of a bare int. Those still need their own handler or they call std::terminate.`,
      `Throwing a derived object and catching the base is the normal path. The handler can print what() and continue, rethrow with a bare throw, or translate the failure into another type. A bare throw inside a catch preserves the original object. throw error copies or moves it and can change the dynamic type if you throw the base parameter. The header also provides exception_ptr, current_exception, and rethrow_exception for moving an exception to another thread. An empty exception_ptr rethrows nothing useful. This lesson stays on one thread and prints the message.`,
    ],
    points: [
      `Catch const std::exception&, not std::exception by value.`,
      `what() is virtual, const, and noexcept.`,
      `A catch clause only sees types in its inheritance branch.`,
      `A bare throw rethrows the current exception without slicing it.`,
    ],
    modern: `C++20 does not change the exception base, and C++23 std::stacktrace does not replace what(). Prefer not to use exceptions for ordinary control flow, and when you do catch, keep the reference const.`,
    code: `
#include <exception>
#include <iostream>
#include <stdexcept>

class DemoError : public std::exception {
public:
    const char* what() const noexcept override {
        return "demo failed";
    }
};

int main() {
    try {
        throw DemoError();
    } catch (const std::exception& error) {
        std::cout << "demo: " << error.what() << std::endl;
    }

    try {
        throw std::invalid_argument("bad id");
    } catch (const std::exception& error) {
        std::cout << "what: " << error.what() << std::endl;
    }

    std::cout << "continued: yes" << std::endl;
    return 0;
}
`,
    check: {
      q: `Why catch const std::exception& instead of std::exception by value?`,
      choices: [
        `By-value catch is ill-formed`,
        `what() is a static function and needs a reference for linkage`,
        `Only references can leave a try block`,
        `A by-value catch slices off the derived type and can lose the overriding what()`,
      ],
      answer: 3,
      why: `The base subobject is what gets copied. The virtual call then sees the base, not the object you threw.`,
    },
  },
  lib_stdexcept: {
    lede: `The <stdexcept> header defines the standard derived exceptions: invalid_argument reports a bad function argument, and out_of_range reports an index outside a sequence.`,
    paragraphs: [
      `logic_error is the base for failures that are bugs in the caller: invalid_argument, domain_error, length_error, and out_of_range. runtime_error is the base for failures that a correct program can still hit: range_error, overflow_error, and underflow_error. The constructors take a std::string message. what() returns a C string that implementations typically copy from that message. Catch the derived type when the recovery differs, and catch std::exception when every standard failure gets the same log line. Order matters. A handler for the base placed first makes the derived handler unreachable.`,
      `invalid_argument is the right signal when a precondition such as a score range is violated and the function is specified to throw. It is the wrong signal for a missing map key that the caller expects to probe: return an optional or use contains. out_of_range is what vector::at and map::at throw. Do not throw it for a programmer-checked operator[] failure, because operator[] is specified as undefined, not as an exception. Keep the message stable enough to log and specific enough to debug.`,
    ],
    points: [
      `invalid_argument and out_of_range derive from logic_error.`,
      `runtime_error is the sibling base for failures that are not logic bugs.`,
      `Put derived catch clauses before a catch of the base.`,
      `what() exposes the message you passed to the constructor.`,
    ],
    modern: `These types are unchanged in C++20. C++23 std::expected is often a better function result than throwing invalid_argument for ordinary rejection, while the exception types remain appropriate for broken preconditions.`,
    code: `
#include <iostream>
#include <stdexcept>

int parse_score(int value) {
    if (value < 0 || value > 100) {
        throw std::invalid_argument("score out of policy");
    }
    return value;
}

int at_index(int index) {
    if (index < 0 || index >= 3) {
        throw std::out_of_range("index out of range");
    }
    return index * 10;
}

int main() {
    try {
        const int score = parse_score(120);
        std::cout << "score: " << score << std::endl;
    } catch (const std::invalid_argument& error) {
        std::cout << "invalid: " << error.what() << std::endl;
    } catch (const std::exception& error) {
        std::cout << "other: " << error.what() << std::endl;
    }

    try {
        const int cell = at_index(5);
        std::cout << "cell: " << cell << std::endl;
    } catch (const std::out_of_range& error) {
        std::cout << "range: " << error.what() << std::endl;
    }

    const int ok = parse_score(80);
    std::cout << "ok: " << ok << std::endl;
    std::cout << "cell0: " << at_index(1) << std::endl;
    return 0;
}
`,
    check: {
      q: `Which base does std::invalid_argument derive from?`,
      choices: [
        `std::logic_error`,
        `std::runtime_error`,
        `std::bad_alloc`,
        `std::system_error`,
      ],
      answer: 0,
      why: `invalid_argument is a logic_error. It reports a broken precondition, not an environmental runtime failure.`,
    },
  },
  lib_new: {
    lede: `The new-expression allocates and constructs, the matching delete-expression destroys and frees, and ordinary code should prefer a container or a smart pointer.`,
    paragraphs: [
      `new int(42) allocates one int and initializes it. delete frees that one object. new int[4] allocates an array, and only delete[] is correct for it. Mixing delete and delete[] is undefined. The nothrow form, new (std::nothrow) int(8), returns a null pointer instead of throwing std::bad_alloc when allocation fails. Placement new, also declared in this header, constructs an object in storage you already own and does not allocate. You call the destructor yourself and you do not delete that pointer unless you also allocated the storage.`,
      `Every successful new in ordinary code needs exactly one matching delete on every path, including paths that throw later. That bookkeeping is why vector, string, and unique_ptr exist. They tie the deallocation to a destructor, so a return or an exception cannot skip it. Reach for the new-expression when you are implementing a container, a custom deleter, or an example that shows the mechanism.`,
    ],
    points: [
      `delete matches new. delete[] matches new[].`,
      `The nothrow new returns nullptr on failure instead of throwing bad_alloc.`,
      `Placement new constructs into existing storage and does not allocate.`,
      `Prefer vector, string, or unique_ptr so destruction frees the memory.`,
    ],
    modern: `C++20 adds destroying operator delete, selected by std::destroying_delete_t, for types that must see themselves before their members die. Ordinary code still uses containers, and every new in the sample below is paired with delete.`,
    code: `
#include <iostream>
#include <new>

int main() {
    int* single = new int(42);
    std::cout << "single: " << *single << std::endl;
    delete single;

    int* many = new int[4]{1, 2, 3, 4};
    int sum = 0;
    for (int index = 0; index < 4; ++index) {
        sum += many[index];
        std::cout << "slot: " << many[index] << std::endl;
    }
    std::cout << "sum: " << sum << std::endl;
    delete[] many;

    int* quiet = new (std::nothrow) int(8);
    if (quiet != nullptr) {
        std::cout << "nothrow: " << *quiet << std::endl;
        delete quiet;
    } else {
        std::cout << "nothrow: null" << std::endl;
    }

    std::cout << "leaked: no" << std::endl;
    return 0;
}
`,
    check: {
      q: `Which deallocation matches int* values = new int[4]?`,
      choices: [
        `free(values)`,
        `delete[] values`,
        `delete values`,
        `values.destroy()`,
      ],
      answer: 1,
      why: `An array new-expression pairs with delete[]. Plain delete on that pointer is undefined behavior.`,
    },
  },
  lib_typeinfo: {
    lede: `typeid yields a const std::type_info for an expression, using the dynamic type on a polymorphic glvalue and the static type otherwise.`,
    paragraphs: [
      `A class is polymorphic if it has at least one virtual function. The usual choice is a virtual destructor. typeid on a reference or a dereferenced pointer to that class inspects the vtable and reports the most derived type. Comparing two type_info objects with == is the portable test. name() is a C string whose contents are implementation-defined. On the Itanium ABI used by g++, it is a mangled name. Do not parse it, and do not use it as a map key across compilers.`,
      `hash_code() is a size_t you can store, with the same portability limit as name(): it identifies the type inside one run of one program. typeid does not replace a visitor. If the set of alternatives is closed, std::variant and std::visit are checked at compile time and do not require a string match. If the set is open and the behavior belongs on the object, call a virtual function. typeid is for logging, for tests, and for the rare factory that really has to branch on the dynamic type.`,
    ],
    points: [
      `Polymorphic reference: typeid reports the dynamic type.`,
      `Non-polymorphic expression: typeid reports the static type.`,
      `name() is implementation-defined. Compare type_info objects instead of parsing it.`,
      `typeid on a pointer type does not dereference the pointer.`,
    ],
    modern: `C++20 and C++23 do not give name() a portable spelling, and C++23 std::stacktrace answers a different question. When the alternative set is closed, prefer std::variant over a typeid ladder.`,
    code: `
#include <iostream>
#include <typeinfo>

struct Shape {
    virtual ~Shape() = default;
    virtual const char* tag() const { return "shape"; }
};

struct Circle : Shape {
    const char* tag() const override { return "circle"; }
};

int main() {
    Circle circle;
    Shape& ref = circle;
    const std::type_info& info = typeid(ref);

    std::cout << "name: " << info.name() << std::endl;
    std::cout << "dynamic circle: "
              << (typeid(ref) == typeid(Circle) ? "yes" : "no") << std::endl;
    std::cout << "dynamic shape: "
              << (typeid(ref) == typeid(Shape) ? "yes" : "no") << std::endl;
    std::cout << "tag: " << ref.tag() << std::endl;

    Shape bare;
    Shape& plain = bare;
    std::cout << "plain circle: "
              << (typeid(plain) == typeid(Circle) ? "yes" : "no") << std::endl;
    std::cout << "plain tag: " << plain.tag() << std::endl;
    std::cout << "hash match: "
              << (info.hash_code() == typeid(Circle).hash_code() ? "yes" : "no")
              << std::endl;
    return 0;
}
`,
    check: {
      q: `When does typeid on a reference report the dynamic type?`,
      choices: [
        `Only when the function is marked constexpr`,
        `Whenever the static type is a pointer, even if you do not dereference it`,
        `When the static type is polymorphic, meaning it has a virtual function`,
        `Only after you call name() and the string contains the word virtual`,
      ],
      answer: 2,
      why: `A virtual function makes the class polymorphic. typeid on a glvalue of that type then follows the dynamic type.`,
    },
  },
  lib_thread: {
    lede: `std::thread starts a function on a new thread of execution. If the thread object is still joinable when it is destroyed, the destructor calls std::terminate.`,
    paragraphs: [
      `The constructor copies or moves its arguments into storage owned by the new thread. A raw pointer argument copies the pointer, which is what you want when the worker must write through a variable that outlives the thread. A reference argument does not compile the way people expect, because the parameter is decayed and then copied. Pass std::ref when you truly need a reference. The callable runs immediately, possibly before the next line of the caller. join waits until the callable returns and then makes the thread object non-joinable.`,
      `join may be called once. A second join is undefined on a non-joinable thread, in the sense that it throws std::system_error. detach also makes the object non-joinable, and it lets the thread run past the lifetime of the object. That is how you leak a write into a destroyed stack variable. This lesson does not detach. One worker writes a string, the main thread joins, and only then does main read the string. That join is the synchronizes-with edge. Without it, reading the string would be a data race.`,
    ],
    points: [
      `Join or detach exactly once. The destructor of a joinable thread terminates.`,
      `Arguments are copied into the thread. Pass a pointer or std::ref to share an object.`,
      `join blocks until the callable finishes and establishes synchronization.`,
      `detach does not wait. Do not use it to avoid a join you still need.`,
    ],
    modern: `C++20 std::jthread joins in its destructor and can take a std::stop_token. This lesson uses std::thread and an explicit join so the lifetime stays visible, without sleeping to hide a missing join.`,
    code: `
#include <iostream>
#include <string>
#include <thread>

void build(std::string* out, int code) {
    *out = "ready";
    if (code >= 0 && code <= 9) {
        out->push_back(static_cast<char>('0' + code));
    }
}

int main() {
    std::string message = "empty";
    std::thread worker(build, &message, 7);
    std::cout << "joinable before: " << (worker.joinable() ? "yes" : "no") << std::endl;
    worker.join();
    std::cout << "joinable after: " << (worker.joinable() ? "yes" : "no") << std::endl;
    std::cout << "message: " << message << std::endl;
    std::cout << "length: " << message.size() << std::endl;
    std::cout << "worker done: " << (message == "ready7" ? "yes" : "no") << std::endl;
    const bool same = std::this_thread::get_id() == worker.get_id();
    std::cout << "id equal: " << (same ? "yes" : "no") << std::endl;
    std::cout << "joined: yes" << std::endl;
    return 0;
}
`,
    check: {
      q: `What happens if a joinable std::thread is destroyed?`,
      choices: [
        `std::terminate is called`,
        `The destructor joins silently`,
        `The destructor detaches silently`,
        `The program leaks the thread and continues with defined behavior`,
      ],
      answer: 0,
      why: `A joinable thread still owns a thread of execution. Destroying the handle without join or detach is defined to terminate.`,
    },
  },
  lib_atomic: {
    lede: `std::atomic<int> makes a read-modify-write on an int indivisible. Two threads can increment the same atomic, join, and then read a total that counts every increment.`,
    paragraphs: [
      `A plain int incremented by two threads without synchronization is a data race, and a data race is undefined behavior. fetch_add performs the add as one atomic operation and returns the previous value. The default memory order is seq_cst, which is the strongest and the right default until a measurement says otherwise. memory_order_relaxed is enough for a counter whose only later read happens after both threads have been joined, because the join synchronizes the threads even if the atomic itself does not order other data.`,
      `atomic<int> is neither copyable nor movable, so you cannot pass it to std::thread by value. Pass a pointer, or pass std::ref. is_lock_free reports whether the implementation uses a lock-free instruction for this type. Integers of machine width usually do. It only means the operation does not take a library mutex. Do not mix a non-atomic write to the same object. The atomic is the only legal way to touch that memory from more than one thread. After the joins, a normal load in the parent sees every fetch_add.`,
    ],
    points: [
      `fetch_add is one read-modify-write. A non-atomic increment from two threads is a data race.`,
      `The default order is sequentially consistent.`,
      `relaxed is enough here because join happens before the printing load.`,
      `Pass an atomic by pointer or reference. It is not copyable.`,
    ],
    modern: `C++20 adds std::atomic_ref, so you can perform atomic operations on a suitably aligned object that was not declared atomic, and it adds wait and notify on atomic. Neither replaces fetch_add for a counter.`,
    code: `
#include <atomic>
#include <iostream>
#include <thread>

void bump(std::atomic<int>* counter, int times) {
    for (int step = 0; step < times; ++step) {
        counter->fetch_add(1, std::memory_order_relaxed);
    }
}

int main() {
    std::atomic<int> total{0};
    std::thread left(bump, &total, 1000);
    std::thread right(bump, &total, 1000);
    left.join();
    right.join();

    std::cout << "total: " << total.load(std::memory_order_relaxed) << std::endl;
    std::cout << "matches: " << (total.load() == 2000 ? "yes" : "no") << std::endl;
    total.store(5);
    total.fetch_add(2);
    std::cout << "after: " << total.load() << std::endl;
    std::cout << "threads joined: yes" << std::endl;
    return 0;
}
`,
    check: {
      q: `Why is a non-atomic int incremented from two threads undefined behavior?`,
      choices: [
        `int overflow is undefined even for a single thread at this magnitude`,
        `std::thread copies the int and the copies cannot be added`,
        `fetch_add is only defined for pointers`,
        `Concurrent conflicting writes without synchronization are a data race`,
      ],
      answer: 3,
      why: `The increments race. std::atomic<int>::fetch_add makes each update indivisible, and the joins make the final load safe.`,
    },
  },
  lib_valarray: {
    lede: `std::valarray<T> is a numeric array with element-wise arithmetic. Adding two valarrays adds matching elements and returns a new valarray.`,
    paragraphs: [
      `The operators are the reason the type exists. a + b, a * b, and a * scalar each produce a valarray rather than mutating in place, unless you use the computed-assignment forms. sum, min, and max reduce the elements. apply takes a function pointer and returns a valarray of the results. A non-capturing function, or a function pointer, matches the signature. A capturing lambda does not convert to that pointer. The size is fixed after construction unless you call resize, which destroys the old values. Indexing is unchecked operator[].`,
      `valarray is not a general container. It was specified for numeric slices, and the slice, gslice, mask, and indirect helpers are easy to alias incorrectly. The standard gives those auxiliary types unusual reference semantics. For new numeric code, a std::vector plus a loop or a ranges algorithm is easier to reason about and just as fast once the optimizer sees the loop. Use valarray when you already have it or when the element-wise expression really is the whole program. Do not build an object model on top of it.`,
    ],
    points: [
      `Arithmetic operators act element by element and return a new valarray.`,
      `sum, min, and max reduce the whole array.`,
      `apply expects a function pointer, not a capturing lambda.`,
      `Prefer vector for ordinary sequences. valarray is a numeric niche.`,
    ],
    modern: `C++20 ranges and std::span did not adopt valarray, and there is no std::erase for it. New numeric code should use std::vector with <numeric> or a dedicated library, and keep valarray for the element-wise expressions it already expresses.`,
    code: `
#include <iostream>
#include <valarray>

int twice(int value) {
    return value * 2;
}

int main() {
    const std::valarray<int> left{1, 2, 3, 4};
    const std::valarray<int> right{10, 20, 30, 40};
    const std::valarray<int> sum = left + right;

    std::cout << "sum: " << sum.sum() << std::endl;
    std::cout << "c0: " << sum[0] << std::endl;
    std::cout << "c1: " << sum[1] << std::endl;
    std::cout << "c2: " << sum[2] << std::endl;
    std::cout << "c3: " << sum[3] << std::endl;

    const std::valarray<int> scaled = sum.apply(twice);
    std::cout << "scaled sum: " << scaled.sum() << std::endl;
    std::cout << "size: " << sum.size() << std::endl;
    std::cout << "min: " << sum.min() << std::endl;
    std::cout << "max: " << sum.max() << std::endl;
    return 0;
}
`,
    check: {
      q: `What does operator+ do with two std::valarray<int> values of the same length?`,
      choices: [
        `It concatenates them like a string`,
        `It adds matching elements and returns a new valarray`,
        `It computes the dot product as a single int`,
        `It sorts both arrays and then merges them`,
      ],
      answer: 1,
      why: `valarray arithmetic is element-wise. sum() is the separate reduction that turns the result into one number.`,
    },
  },
  lib_operator_new: {
    lede: `::operator new(std::size_t) is the allocation function: it reserves raw bytes and does not run a constructor, while the new-expression calls it and then constructs.`,
    paragraphs: [
      `Calling ::operator new yourself is how you separate those steps. The pointer you get is not an object yet, except for implicit-lifetime types that C++20 starts when the allocation succeeds. For a class type you placement-new the object into that storage, use it, call the destructor by hand, and then pass the same address to ::operator delete. Skipping the destructor leaks resources the constructor acquired. Pair the allocation function with the deallocation function.`,
      `The throwing form calls the new handler and then throws std::bad_alloc if it still cannot allocate. The nothrow form returns nullptr. There is a sized class of overloads, and C++17 added over-aligned overloads that take std::align_val_t. Replacing the global operator new is a process-wide change and it must not be done casually inside a demo that also uses iostream. Call the existing global function instead. Array allocation is ::operator new[] paired with ::operator delete[]. Mixing the array and non-array forms is undefined, just as mixing delete and delete[] is undefined.`,
    ],
    points: [
      `::operator new allocates bytes. It does not construct a class object.`,
      `Placement new constructs in storage you already hold.`,
      `Call the destructor yourself, then ::operator delete.`,
      `Do not replace the global allocation function in application code without a reason.`,
    ],
    modern: `C++17 added the aligned allocation functions, and C++20 added destroying operator delete for types that opt in. The sample uses the ordinary scalar ::operator new and ::operator delete and frees both blocks.`,
    code: `
#include <iostream>
#include <new>

struct Slot {
    int value;
    explicit Slot(int input) : value(input) {
        std::cout << "ctor: " << value << std::endl;
    }
    ~Slot() {
        std::cout << "dtor: " << value << std::endl;
    }
};

int main() {
    void* raw = ::operator new(sizeof(Slot));
    Slot* slot = new (raw) Slot(42);
    std::cout << "value: " << slot->value << std::endl;
    slot->~Slot();
    ::operator delete(raw);

    void* bytes = ::operator new(sizeof(int) * 3);
    int* nums = static_cast<int*>(bytes);
    nums[0] = 1;
    nums[1] = 2;
    nums[2] = 3;
    std::cout << "total: " << (nums[0] + nums[1] + nums[2]) << std::endl;
    ::operator delete(bytes);

    std::cout << "released: yes" << std::endl;
    return 0;
}
`,
    check: {
      q: `What does a direct call to ::operator new(sizeof(Slot)) do?`,
      choices: [
        `It default-constructs a Slot and returns a Slot*`,
        `It allocates raw bytes and does not run the Slot constructor`,
        `It constructs a Slot and registers it with the garbage collector`,
        `It is ill-formed because only the new-expression may allocate`,
      ],
      answer: 1,
      why: `The allocation function returns storage. Placement new is the separate step that runs the constructor.`,
    },
  },
  lib_operator_delete: {
    lede: `operator delete is the deallocation function: a delete-expression calls the destructor first and then the matching operator delete, including a class-specific overload when the static type declares one.`,
    paragraphs: [
      `The global signatures are ::operator delete(void*) and, since C++14, ::operator delete(void*, std::size_t). The sized form lets an allocator return the block without storing the size beside it. A class may declare its own operator new and operator delete as static members. The new-expression and the delete-expression then use those, even though they look like ordinary new and delete at the call site. If you define one, define the match.`,
      `operator delete must not throw. It must not run the destructor. By the time it is entered, the object's lifetime has already ended, unless the type uses C++20 destroying delete, in which case the deallocation function is responsible for the destructor call. That is an expert overload. The usual member just prints, forwards to ::operator delete, and returns. In the sample, the delete-expression obtains the memory from the class operator new and returns it through the class operator delete.`,
    ],
    points: [
      `The delete-expression destroys the object, then calls operator delete.`,
      `A class-specific operator delete must be a static member.`,
      `The sized deallocation function receives the byte count.`,
      `operator delete does not throw and does not construct anything.`,
    ],
    modern: `C++14 sized deallocation is what the sample defines. C++20 destroying delete, tagged with std::destroying_delete_t, runs instead of the usual destructor-then-delete sequence when the type must observe itself during teardown.`,
    code: `
#include <cstddef>
#include <iostream>
#include <new>

struct Packet {
    int id;

    static void* operator new(std::size_t bytes) {
        std::cout << "alloc: " << bytes << std::endl;
        return ::operator new(bytes);
    }

    static void operator delete(void* pointer, std::size_t bytes) {
        std::cout << "free: " << bytes << std::endl;
        ::operator delete(pointer, bytes);
    }

    explicit Packet(int value) : id(value) {}
};

int main() {
    Packet* packet = new Packet(7);
    std::cout << "id: " << packet->id << std::endl;
    delete packet;

    Packet* second = new Packet(9);
    std::cout << "second: " << second->id << std::endl;
    delete second;

    std::cout << "status: released" << std::endl;
    return 0;
}
`,
    check: {
      q: `When a class defines operator delete, what calls it?`,
      choices: [
        `The delete-expression, after the destructor runs`,
        `The constructor, if initialization throws`,
        `std::vector, on every push_back`,
        `Nothing. operator delete is only documentation`,
      ],
      answer: 0,
      why: `The delete-expression looks up a class-specific deallocation function and calls it after the destructor. The sample then forwards to the global function.`,
    },
  },
  lib_stl_cheatsheet: {
    lede: `A typical standard-library pass stores values in a vector, orders them with a function from <algorithm>, and counts them in a map. Those three cover more programs than a longer list of containers.`,
    paragraphs: [
      `Start with vector unless you have measured a reason not to. It is contiguous, it grows at the back, and the algorithms were written for its iterators. sort brings operator< order to the buffer. find returns an iterator you compare with end. Once the values are sorted, a single linear pass fills a map from value to count. The map then answers contains and at in logarithmic time and prints in key order, which a second walk of the vector would not summarize as clearly.`,
      `Reach for another container only when the access pattern demands it. deque if both ends move, list if iterators must survive a middle splice, unordered_map if the keys are not ordered and the table is large, array if the length is a constant. Adaptors such as stack hide iterators on purpose. Smart pointers from <memory> own heap objects that do not belong in a container of raw new. The cheat is the composition, not a catalog: vector holds, algorithm orders, map counts.`,
    ],
    points: [
      `vector is the default sequence. sort and find take its iterators.`,
      `map turns sorted values into key-order counts.`,
      `contains is the C++20 presence test on the map.`,
      `Switch containers only when the access pattern requires it.`,
    ],
    modern: `C++20 std::ranges::sort and map::contains shorten the same program, and std::erase removes from the vector without the erase-remove shuffle. std::format can replace the labeled stream insertions when you want one format string.`,
    code: `
#include <algorithm>
#include <iostream>
#include <map>
#include <vector>

int main() {
    std::vector<int> raw{4, 1, 4, 2, 1};
    std::sort(raw.begin(), raw.end());

    std::cout << "sorted:";
    for (int value : raw) {
        std::cout << " " << value;
    }
    std::cout << std::endl;

    std::map<int, int> freq;
    for (int value : raw) {
        freq[value] += 1;
    }
    for (const auto& [value, count] : freq) {
        std::cout << value << " x " << count << std::endl;
    }

    const auto found = std::find(raw.begin(), raw.end(), 2);
    std::cout << "found 2: " << (found != raw.end() ? "yes" : "no") << std::endl;
    std::cout << "has 4: " << (freq.contains(4) ? "yes" : "no") << std::endl;
    std::cout << "count 1: " << freq.at(1) << std::endl;
    std::cout << "kinds: " << freq.size() << std::endl;
    return 0;
}
`,
    check: {
      q: `In the cheatsheet program, what is the map for?`,
      choices: [
        `Sorting the vector in place`,
        `Counting how many times each value occurs, in key order`,
        `Replacing std::find with a hash of the vector buffer`,
        `Owning the vector so it does not need a destructor`,
      ],
      answer: 1,
      why: `The vector stores and sort orders. The map records a count per distinct key and iterates in sorted key order.`,
    },
  },
};




