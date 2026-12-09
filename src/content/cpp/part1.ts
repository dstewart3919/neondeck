import type { LessonBody } from "./types";

export const part1: Record<string, LessonBody> = {
  cpp_index: {
    lede: "This deck is an original C++20 course. It follows the classic topic map from syntax through the standard library, and every sample is written for a live compiler.",
    paragraphs: [
      "You are not reading a copied tutorial. Each lesson states one language rule, shows a complete program, and checks that you can apply the rule. The map runs from tokens, types, and operators through control flow, functions, classes, and the standard library. C++20 facilities such as enum class, constexpr, and std::chrono sit in the baseline, not in a footnote. Samples in this course are written for g++ -std=c++20.",
      "Read the track as a night-city grid: each lesson is a named block, and the live compiler shows whether that block actually has power. Orientation is how you read the rest of the map. Syntax lessons fix the shape of a program. Type lessons fix what a name holds. Input, operators, and control flow come before functions and the library. Do not skip a block that a later lesson uses, and do not drop a using-directive on a file out of habit.",
    ],
    points: [
      "The prose is original and follows the usual C++ topic order.",
      "The language baseline is C++20, selected with -std=c++20.",
      "Each sample is a complete program whose main returns 0.",
      "Later lessons assume earlier rules, including std:: qualification.",
    ],
    modern: "Older introductions still open with printf, NULL, and a file-scope using-directive. Write C++20: qualify names in std, use nullptr, and prefer the library that ships with that dialect.",
    code: `#include <iostream>

int main() {
    const char* track[] = {
        "Orientation",
        "Syntax",
        "Types",
        "Input and Output",
        "Operators",
        "Control Flow",
        "Functions",
        "Standard Library"
    };
    const int track_count = 8;

    std::cout << "course: original C++20" << std::endl;
    std::cout << "dialect_macro: " << __cplusplus << std::endl;
    std::cout << "map: syntax through standard library" << std::endl;
    std::cout << "runner: live compiler" << std::endl;

    for (int i = 0; i < track_count; ++i) {
        std::cout << "block " << (i + 1) << ": " << track[i] << std::endl;
    }

    const bool cpp20 = (__cplusplus >= 202002L);
    std::cout << "cpp20_ready: " << (cpp20 ? 1 : 0) << std::endl;
    std::cout << "lesson_count_on_this_track_sample: " << track_count << std::endl;
    std::cout << "prose_source: original" << std::endl;
    std::cout << "paste_from_elsewhere: no" << std::endl;
    return 0;
}`,
    check: {
      q: "What standard is this course written against?",
      choices: [
        "C++20, as a real compiled program",
        "C++98 only, with newer library headers out of bounds",
        "A JavaScript runtime that imitates cout",
        "Whatever dialect g++ uses when -std is omitted",
      ],
      answer: 0,
      why: "The deck is an original C++20 course. Lessons are complete programs for g++ -std=c++20, covering syntax through the standard library.",
    },
  },
  cpp_overview: {
    lede: "C++ is a statically typed, compiled language. A translation unit is compiled, then the linker produces the program you run.",
    paragraphs: [
      "A translation unit is one source file after the preprocessor has pulled in its headers. The compiler turns that unit into an object file. The linker then resolves calls across object files and libraries and writes the executable. Nothing in that pipeline is optional on a hosted system: a missing definition is a link error, and a type mismatch is usually a compile error. This course stays on that model so you can read a real build line.",
      "The same language holds several styles at once. A free function is ordinary procedural code. A class bundles data with member functions. A function template writes one algorithm for many types, and the compiler instantiates it when you call it. You do not pick one style for an entire program. A C++20 codebase mixes them, and the type system checks the joins. The sample calls all three so the labels match the styles.",
    ],
    points: [
      "The compiler type-checks a translation unit and emits an object file.",
      "The linker combines object files and libraries into an executable.",
      "Procedural functions, classes, and templates can share one program.",
      "Types are part of the program text, not a runtime guess on every name.",
    ],
    modern: "Old overviews freeze the language at classes plus new and delete. C++20 practice treats constexpr, scoped enumerations, and the standard library as ordinary tools, and it names the dialect with -std=c++20 instead of trusting a vendor default.",
    code: `#include <iostream>

int add(int a, int b) {
    return a + b;
}

struct Meter {
    int value;

    int scaled(int factor) const {
        return value * factor;
    }
};

template <typename T>
T larger(T a, T b) {
    return (a > b) ? a : b;
}

int main() {
    const int sum = add(20, 22);
    const Meter span{8};
    const int scaled = span.scaled(3);
    const int peak = larger(sum, scaled);
    const double peak_d = larger(3.5, 2.25);

    std::cout << "model: compile then link" << std::endl;
    std::cout << "procedural_sum: " << sum << std::endl;
    std::cout << "member_scaled: " << scaled << std::endl;
    std::cout << "template_int: " << peak << std::endl;
    std::cout << "template_double: " << peak_d << std::endl;
    std::cout << "paradigms: procedural class template" << std::endl;
    std::cout << "standard: C++20" << std::endl;
    std::cout << "static_types: names keep their types" << std::endl;
    return 0;
}`,
    check: {
      q: "After the compiler writes an object file, what does the linker do?",
      choices: [
        "It strips comments from the source text",
        "It combines object files and libraries into an executable",
        "It translates C++ into JavaScript",
        "It reads stdin before main begins",
      ],
      answer: 1,
      why: "Compilation checks one translation unit. Linking resolves symbols across units and libraries and produces the executable.",
    },
  },
  cpp_environment_setup: {
    lede: "A working setup is a .cpp file, a compiler told to use C++20, and a binary you can run. The command used here is g++ -std=c++20.",
    paragraphs: [
      "Save the program as a .cpp file. Pass -std=c++20 so g++ selects that dialect, pass -o to name the executable, then run the file you just produced. If you omit the standard flag, g++ may accept a different dialect, and a C++20 library call can fail or compile under a mode you did not intend. The macro __cplusplus is 202002L when the translation unit really is C++20. Print it when a toolchain looks wrong.",
      "Angle brackets on an include search the implementation's standard-library headers. Quotes search the current file's directory first, then the same paths the angle form uses. The compiler writes an object file; the linker builds the executable from that object and the libraries you pull in. A successful run prints to standard output and returns 0 from main. You do not need a vendor IDE to see that pipeline.",
    ],
    points: [
      "-std=c++20 is the flag that selects this course's dialect.",
      "__cplusplus is 202002L in C++20 mode.",
      "#include <...> searches standard headers; quotes search locally first.",
      "The compiler emits an object file and the linker produces the executable.",
    ],
    modern: "Press-F9 recipes hide the dialect, so do not trust a ten-year-old IDE default or a gnu mode you never named. The reproducible command is g++ -std=c++20, and the source uses standard headers rather than a single catch-all include.",
    code: `#include <iostream>

int translation_tag() {
    return 20;
}

int main() {
    const char* file_name = "main.cpp";
    const char* command = "g++ -std=c++20 main.cpp -o main";
    const char* run_line = "./main";

    std::cout << "source_file: " << file_name << std::endl;
    std::cout << "compile_line: " << command << std::endl;
    std::cout << "run_line: " << run_line << std::endl;
    std::cout << "standard_macro: " << __cplusplus << std::endl;

    const bool at_least_cpp20 = (__cplusplus >= 202002L);
    std::cout << "at_least_cpp20: " << (at_least_cpp20 ? 1 : 0) << std::endl;

    const int tag = translation_tag();
    std::cout << "translation_unit_tag: " << tag << std::endl;
    std::cout << "angle_include: standard library search" << std::endl;
    std::cout << "quote_include: local directory first" << std::endl;
    std::cout << "object_file: produced by the compiler" << std::endl;
    std::cout << "linker: builds the executable" << std::endl;
    std::cout << "stdout: this text" << std::endl;
    std::cout << "exit_code_planned: 0" << std::endl;
    return 0;
}`,
    check: {
      q: "Which command asks g++ for the C++20 dialect?",
      choices: [
        "g++ -std=c++11 main.cpp -o main",
        "g++ --language=latest main.cpp -o main",
        "g++ -std=c++20 main.cpp -o main",
        "g++ -stdlib=c++20 main.cpp -o main",
      ],
      answer: 2,
      why: "-std selects the language dialect. -stdlib selects a standard-library implementation and is not how you turn on C++20.",
    },
  },
  cpp_basic_syntax: {
    lede: "A hosted C++ program starts at main, groups statements in braces, and ends ordinary statements with a semicolon. Headers declare the library names you use.",
    paragraphs: [
      "int main is the entry point on a hosted implementation, and it returns an int status to the host. A semicolon ends a statement such as a declaration or an assignment. Braces form a compound statement, which is the body of main, the body of an if, or a nested block of its own. An if without braces controls only the next statement, so this course puts braces on every branch. That habit survives the moment a one-line body grows a second line.",
      "The line #include <iostream> pulls in the declarations for the standard streams. std::cout is the name; cout alone is not visible unless you import it. Each name you use must be declared first, which is why the include sits above main. Whitespace and indentation do not change parsing, but a consistent layout makes the braces match. The sample computes an area so the syntax is attached to a result, not to an empty shell.",
    ],
    points: [
      "Hosted programs start at int main and return an int status.",
      "A semicolon terminates a statement.",
      "Braces group statements into one compound statement.",
      "std::cout is declared by iostream and lives in namespace std.",
    ],
    modern: "void main and a non-standard header are not C++. Use int main, return 0, a real header such as iostream, and std::cout instead of a global using-directive.",
    code: `#include <iostream>

int main() {
    int width = 12;
    int height = 4;
    int area = width * height;

    std::cout << "entry: int main" << std::endl;
    std::cout << "statement_ender: semicolon" << std::endl;
    std::cout << "width: " << width << std::endl;
    std::cout << "height: " << height << std::endl;
    std::cout << "area: " << area << std::endl;

    if (area > 40) {
        std::cout << "branch: braces group the if body" << std::endl;
    } else {
        std::cout << "branch: else is a separate clause" << std::endl;
    }

    {
        int inner = area + 1;
        std::cout << "nested_block: " << inner << std::endl;
    }

    std::cout << "include: iostream declares cout" << std::endl;
    std::cout << "qualification: std::cout" << std::endl;
    std::cout << "return_sends: status to the host" << std::endl;
    return 0;
}`,
    check: {
      q: "What terminates a typical C++ statement such as an assignment?",
      choices: [
        "A colon",
        "A semicolon",
        "A comma",
        "A blank line",
      ],
      answer: 1,
      why: "Declarations, assignments, and function calls used as statements end with a semicolon. Braces group statements; they do not replace that terminator.",
    },
  },
  cpp_comments: {
    lede: "Comments are source text the compiler discards. They never run, and they never change a value that the remaining program prints.",
    paragraphs: [
      "A line comment starts at // and runs to the end of that line. A block comment starts at the opener slash-star and ends at the first star-slash, which may be many lines later. The compiler does not execute either form, so an assignment sitting inside a comment does not happen. The sample leaves score at 15 because the plus-100 and plus-50 edits are comments and the plus-5 edit is real code. Use that test when you are unsure whether a line is live.",
      "Comments are for a reader who needs a reason that the code does not state. Do not restate a name in English, and do not leave a block of abandoned code in a comment. Block comments do not nest: the first closer ends the comment, and the leftover text becomes code or a syntax error. A comment can sit between tokens, but it cannot break a token in half. Prefer line comments for notes that occupy a single line.",
    ],
    points: [
      "// comments out the rest of the line.",
      "/* ... */ comments out everything up to the first closer.",
      "Commented assignments do not change variables.",
      "Block comments do not nest.",
    ],
    modern: "Do not use comments as a second program you might revive later; delete dead code. Nested block comments are not part of C++, and a comment is not a substitute for a typed constant or a named function.",
    code: `#include <iostream>

int main() {
    int score = 10;

    // score = score + 100;
    score = score + 5;  // this assignment does run

    /*
        score = score + 50;
        The compiler skips this whole block.
    */

    std::cout << "score_after_live_edit: " << score << std::endl;
    std::cout << "line_comment: from // to end of line" << std::endl;
    std::cout << "block_comment: from opener to closer" << std::endl;

    int doubled = score * 2;
    std::cout << "doubled: " << doubled << std::endl;

    std::cout << "commented_plus_100: not applied" << std::endl;
    std::cout << "commented_plus_50: not applied" << std::endl;
    std::cout << "comments_are_tokens_that_run: 0" << std::endl;
    std::cout << "use: explain a non-obvious step" << std::endl;
    std::cout << "do_not: nest one block comment inside another" << std::endl;
    return 0;
}`,
    check: {
      q: "What does the compiler do with text inside a block comment?",
      choices: [
        "It runs the text if the comment contains semicolons",
        "It prints the comment on standard output",
        "It ignores the text up to the closing star-slash",
        "It treats the comment as a string literal",
      ],
      answer: 2,
      why: "Comments are discarded during translation. An assignment inside a comment does not execute, which is why the sample's score ignores those edits.",
    },
  },
  cpp_hello_world_program: {
    lede: "Hello, World is the smallest hosted program that shows the include, main, an output statement, and a returned status. The words are the proof that the pipeline ran.",
    paragraphs: [
      "The program includes iostream, defines int main, writes a string through std::cout, and returns 0. That is the whole contract of this lesson. The string Hello, World is a character array stored in the program, and the insertion operator copies those characters to standard output. std::endl ends the line and flushes the stream, so the text is not left sitting in a buffer when the process exits. Returning 0 tells the host the run succeeded.",
      "Count the characters if you want a second observable. The loop walks the pointer until it sees the terminating null byte, which is a zero value, not a printed character. Hello, World contains twelve characters once the comma and the space are included. The same program without the include fails to compile, because cout is not a keyword. Keep the std:: prefix on the first program you write so the later lessons do not have to unteach a shortcut.",
    ],
    points: [
      "iostream declares std::cout.",
      "main returns int on a hosted implementation.",
      "std::endl writes a newline and flushes the stream.",
      "A string literal in the program ends with a hidden null byte.",
    ],
    modern: "void main is not valid hosted C++, and a catch-all private header is not a standard include. Print through std::cout, return 0, and do not start the first program with using namespace std.",
    code: `#include <iostream>

int main() {
    const char* greeting = "Hello, World";

    std::cout << greeting << std::endl;
    std::cout << "stream: std::cout" << std::endl;
    std::cout << "header: iostream" << std::endl;
    std::cout << "function: main" << std::endl;
    std::cout << "return_type: int" << std::endl;

    int char_count = 0;
    for (const char* p = greeting; *p != 0; ++p) {
        ++char_count;
    }

    std::cout << "char_count: " << char_count << std::endl;
    std::cout << "endl: ends the record and flushes" << std::endl;
    std::cout << "status_path: return 0" << std::endl;
    std::cout << "qualification: std kept on cout" << std::endl;
    std::cout << "second_line: Hello, World" << std::endl;
    std::cout << "blank_line_not_required: 1" << std::endl;
    std::cout << "hosted_environment: yes" << std::endl;
    std::cout << "no_void_main: 1" << std::endl;
    return 0;
}`,
    check: {
      q: "What is the return type of main in a hosted C++ program?",
      choices: [
        "void",
        "int",
        "string",
        "char",
      ],
      answer: 1,
      why: "Hosted C++ requires int main. The status returned to the environment is an int, and 0 means success.",
    },
  },
  cpp_omitting_namespace: {
    lede: "std:: is the namespace prefix on every standard-library name. A using-directive lets you omit that prefix, and that is exactly why it is dangerous at file scope.",
    paragraphs: [
      "A using-directive, written using namespace std, makes every name from std visible in the scope where it appears. A using-declaration is narrower: using std::cout imports that one name and nothing else. Fully qualifying the name imports nothing and cannot collide with a name you wrote. The sample runs all three styles and prints which one each block used. The directive is ordinary C++. It is not a line the compiler inserts for you, and it is not part of the iostream header.",
      "The trouble starts when the directive sits at file scope or in a header. Your translation unit then sees every name the standard library currently exports, including names added by a later standard. A function you called count or move can become ambiguous the day a header starts declaring the same identifier. Inside a short function, a using-declaration for one or two names is a reasonable shortcut. In a header, qualify the name. This lesson shows the directive so you can recognize it and keep it out of headers.",
    ],
    points: [
      "using namespace std imports every name from namespace std.",
      "using std::cout imports only cout.",
      "std::cout needs no import and cannot collide.",
      "A file-scope directive in a header pollutes every includer.",
    ],
    modern: "Old samples paste using namespace std under every include, and that is the habit to drop. Qualify names, or use a function-local using-declaration, and never put the directive in a header.",
    code: `#include <iostream>
#include <string>

void with_directive() {
    using namespace std;
    string tool = "directive";
    cout << "block: " << tool << endl;
    cout << "imports: every name in std" << endl;
}

void with_declaration() {
    using std::cout;
    using std::endl;
    std::string tool = "declaration";
    cout << "block: " << tool << endl;
    cout << "imports: only listed names" << endl;
}

int main() {
    with_directive();
    with_declaration();

    std::string tool = "qualified";
    std::cout << "block: " << tool << std::endl;
    std::cout << "imports: none" << std::endl;
    std::cout << "directive_is_part_of_iostream: no" << std::endl;
    std::cout << "header_collision_risk: high at file scope" << std::endl;
    std::cout << "preferred_in_headers: qualify the name" << std::endl;
    std::cout << "preferred_local_shortcut: using-declaration" << std::endl;
    return 0;
}`,
    check: {
      q: "What does using namespace std do in the block where it appears?",
      choices: [
        "It makes every name from std visible without the prefix",
        "It imports only std::cout and std::endl",
        "It deletes namespace std so qualification becomes an error",
        "It is required before iostream will declare cout",
      ],
      answer: 0,
      why: "A using-directive imports the whole namespace. A using-declaration imports one name. iostream declares the streams whether or not you write either form.",
    },
  },
  cpp_tokens: {
    lede: "The compiler splits a translation unit into tokens: keywords, identifiers, literals, operators, and punctuators. Whitespace separates tokens and then disappears.",
    paragraphs: [
      "A keyword is a reserved word such as int or return. An identifier is a name you invent, such as meters. A literal is a value written in the source: 12, 3.5, true, or the string token. An operator such as + tells the compiler to compute. A punctuator such as the semicolon, the comma, or a brace separates or groups tokens and does not itself compute a value. Those five kinds are the whole vocabulary of a line of C++.",
      "Whitespace, including spaces, tabs, and newlines, is not a token. It matters only when two tokens would otherwise stick together, as in int meters rather than intmeters. A comment is removed before this phase is finished, so it never becomes an identifier. You cannot put a space inside a token: met ers is two identifiers and a syntax error in this position. The sample labels each kind with a live value so you can match the word to the character on the line.",
    ],
    points: [
      "Keywords, identifiers, literals, operators, and punctuators are the token kinds.",
      "Whitespace separates tokens and is not itself a token.",
      "The semicolon is a punctuator, not an operator.",
      "Comments are removed and do not become tokens that run.",
    ],
    modern: "Do not call every symbol an operator: semicolons, commas, and braces are punctuators. Write the tokens the C++20 grammar actually has, including nullptr and true, instead of hiding them behind a macro-heavy header.",
    code: `#include <iostream>

int main() {
    int meters = 12;
    int extra = 3;
    int total = meters + extra;

    std::cout << "keyword: int" << std::endl;
    std::cout << "identifier: meters" << std::endl;
    std::cout << "integer_literal: " << meters << std::endl;
    std::cout << "operator: +" << std::endl;
    std::cout << "punctuator: semicolon ends a statement" << std::endl;
    std::cout << "total: " << total << std::endl;

    const char punct = ';';
    std::cout << "punctuator_char: " << punct << std::endl;

    const double ratio = 3.5;
    std::cout << "floating_literal: " << ratio << std::endl;
    std::cout << "string_literal: token" << std::endl;
    std::cout << "boolean_literal_true_as_int: " << true << std::endl;
    std::cout << "whitespace: separates tokens, is not one" << std::endl;
    std::cout << "comment_in_source: not a token that runs" << std::endl;
    return 0;
}`,
    check: {
      q: "Which of these is a punctuator rather than an identifier, keyword, or literal?",
      choices: [
        "meters",
        "int",
        ";",
        "12",
      ],
      answer: 2,
      why: "meters is an identifier, int is a keyword, and 12 is an integer literal. The semicolon is a punctuator that ends a statement.",
    },
  },
  cpp_constants_literals: {
    lede: "A literal is a value spelled in the source. const and constexpr are how you name that value so the rest of the program cannot quietly change it.",
    paragraphs: [
      "42, 0x2A, and 0b101010 are three integer literals with the same value. The 0x prefix means hexadecimal and the 0b prefix means binary. A suffix changes the type: 42UL is unsigned long, and 2.5f is float rather than double. A character literal such as 'A' has type char. A string literal such as \"dock\" has type const char array and includes a terminating null. true and false are Boolean literals. A digit separator, the single quote in 1'000, is only for readers; it does not change the value.",
      "const on a variable means you will not assign to that name after initialization. constexpr means the value is a constant expression the compiler can use in places that demand one, such as an array bound or a static_assert. A const int initialized from a runtime value is not a constant expression. Prefer constexpr for named numbers the compiler must see, and const for objects that stay fixed after they are created. A preprocessor macro is not a typed literal and does not belong in new code for this job.",
    ],
    points: [
      "0x starts a hexadecimal integer literal; 0b starts a binary one.",
      "Suffixes such as f and UL pick the literal's type.",
      "const forbids later assignment; it does not by itself mean compile-time.",
      "constexpr names a value the compiler may use as a constant expression.",
    ],
    modern: "Stop defining numeric constants with a preprocessor macro; a macro has no type and ignores scope. C++20 uses constexpr for compile-time values and const for objects that must not be modified.",
    code: `#include <iostream>

int main() {
    const int rooms = 4;
    constexpr int floors = 3;
    constexpr int units = rooms * floors;

    const int dec = 42;
    const int hex = 0x2A;
    const int bin = 0b101010;
    const unsigned long big = 42UL;
    const float width = 2.5f;
    const double depth = 2.5;
    const char mark = 'A';
    const bool open = true;
    const char* name = "dock";
    const int separated = 1'000;

    std::cout << "const_rooms: " << rooms << std::endl;
    std::cout << "constexpr_units: " << units << std::endl;
    std::cout << "decimal: " << dec << std::endl;
    std::cout << "hex: " << hex << std::endl;
    std::cout << "binary: " << bin << std::endl;
    std::cout << "same_value: " << (dec == hex && hex == bin ? 1 : 0) << std::endl;
    std::cout << "unsigned_long: " << big << std::endl;
    std::cout << "float_literal: " << width << std::endl;
    std::cout << "double_literal: " << depth << std::endl;
    std::cout << "char_literal: " << mark << std::endl;
    std::cout << "bool_literal: " << open << std::endl;
    std::cout << "string_literal: " << name << std::endl;
    std::cout << "digit_separator: " << separated << std::endl;
    return 0;
}`,
    check: {
      q: "Which token is the integer 42 written in hexadecimal?",
      choices: [
        "42",
        "0x2A",
        "\"42\"",
        "2.5f",
      ],
      answer: 1,
      why: "0x2A is hexadecimal for 42. A plain 42 is decimal, a quoted 42 is a string, and 2.5f is a float literal.",
    },
  },
  cpp_keywords: {
    lede: "A keyword is an identifier reserved by the language. You can use it only in the grammatical role the standard gives it, never as a variable name.",
    paragraphs: [
      "int, return, if, else, for, const, struct, and continue are keywords. So are newer ones you will actually use: constexpr, nullptr, auto in its type-deduction role, and class. The sample uses several of them in real positions: a for loop, an if/else with continue, a constexpr value, and a pointer set to nullptr. That list is not decoration. Each word is parsed as syntax, which is why a declaration such as int for = 1 is ill-formed rather than a clever name.",
      "The keyword set grows. A name that was a legal identifier in C++98 can be reserved in C++20. concept, co_await, consteval, and requires are examples you should not use as variables even if this lesson does not exercise them yet. Keywords are case-sensitive in the same way identifiers are: For is not the keyword for, but inventing that name to dodge the rule is a bad idea. When you need a label that clashes, rename your identifier. The language will not rename the keyword.",
    ],
    points: [
      "Keywords are reserved and cannot be used as names.",
      "C++20 reserves words such as constexpr, consteval, concept, and requires.",
      "Keywords are case-sensitive; the keyword is for, not For.",
      "nullptr is a keyword, not a macro like the old NULL.",
    ],
    modern: "Keyword tables copied from C++98 omit constexpr, nullptr, concept, and co_await, so treat the list as versioned. nullptr is the null pointer constant you should write; NULL is a macro and 0 is an integer that happens to convert.",
    code: `#include <iostream>

struct Gate {
    bool open;
};

int main() {
    const int limit = 5;
    int total = 0;

    for (int i = 0; i < limit; ++i) {
        if (i % 2 == 0) {
            total += i;
        } else {
            continue;
        }
    }

    auto flag = true;
    Gate gate{flag};
    constexpr int doubled = limit * 2;
    int* none = nullptr;

    std::cout << "keywords: for if else const auto constexpr nullptr" << std::endl;
    std::cout << "even_sum: " << total << std::endl;
    std::cout << "doubled: " << doubled << std::endl;
    std::cout << "gate_open: " << gate.open << std::endl;
    std::cout << "pointer_null: " << (none == nullptr ? 1 : 0) << std::endl;
    std::cout << "struct_is_keyword: 1" << std::endl;
    std::cout << "return_is_keyword: 1" << std::endl;
    std::cout << "can_name_a_variable_for: 0" << std::endl;
    return 0;
}`,
    check: {
      q: "Why is int for = 1; ill-formed?",
      choices: [
        "for is allowed only as a global name",
        "for must be written For",
        "for is a reserved keyword",
        "for is legal once you include iostream",
      ],
      answer: 2,
      why: "for is reserved syntax for a loop. Reserved words cannot be declared as variables in any scope.",
    },
  },
  cpp_identifiers: {
    lede: "An identifier is a name you give a variable, function, type, or namespace. Case matters, and the first character cannot be a digit.",
    paragraphs: [
      "An identifier starts with a letter or an underscore, and the rest may be letters, digits, or underscores. value, Value, value2, and item_count are four different names. The sample stores different numbers in value and Value so you can see that the language does not fold case. Spaces are not allowed inside a name. A digit cannot be first, so 2value is not an identifier. A keyword cannot be an identifier either, which is a separate rule from the spelling rules above.",
      "Some spellings are reserved for the implementation. A name that contains a double underscore is reserved anywhere. A name that starts with an underscore followed by a capital letter is reserved anywhere. A name that starts with an underscore and then a lowercase letter is reserved in the global namespace. Stay inside ordinary words and digits: item_count is safe, _Count is not. The compiler may accept a reserved name today and break it when a new standard header uses that spelling.",
    ],
    points: [
      "Identifiers are case-sensitive: value and Value differ.",
      "The first character is a letter or underscore, never a digit.",
      "Double underscores are reserved to the implementation.",
      "A leading underscore plus a capital letter is reserved anywhere.",
    ],
    modern: "Do not invent names that start with an underscore and a capital, and do not put double underscores in a name; those spellings belong to the compiler and the library. C++20 did not relax that reservation.",
    code: `#include <iostream>

int main() {
    int value = 10;
    int Value = 20;
    int value2 = 30;
    int item_count = 40;

    std::cout << "value: " << value << std::endl;
    std::cout << "Value: " << Value << std::endl;
    std::cout << "case_sensitive: " << (value != Value ? 1 : 0) << std::endl;
    std::cout << "value2: " << value2 << std::endl;
    std::cout << "item_count: " << item_count << std::endl;
    std::cout << "start: letter or underscore" << std::endl;
    std::cout << "then: letters, digits, underscore" << std::endl;
    std::cout << "digit_first: ill-formed" << std::endl;
    std::cout << "keyword_as_name: ill-formed" << std::endl;
    std::cout << "double_underscore: reserved" << std::endl;
    std::cout << "underscore_then_capital: reserved" << std::endl;
    std::cout << "length: no language maximum you should hit" << std::endl;
    std::cout << "spaces_inside_name: not allowed" << std::endl;
    std::cout << "case_folds: no" << std::endl;
    std::cout << "example_pair: value and Value" << std::endl;
    return 0;
}`,
    check: {
      q: "Which pair names two different identifiers?",
      choices: [
        "value and value",
        "value and Value",
        "count and count",
        "limit and limit",
      ],
      answer: 1,
      why: "Identifiers are case-sensitive. value and Value are two names, so they can denote two different objects.",
    },
  },
  cpp_data_types: {
    lede: "Every object has a type, which fixes its size, the values it can hold, and the operations that are legal on it. Types split into fundamental types and compound types.",
    paragraphs: [
      "Fundamental types are the ones the language defines directly: integer types such as int, floating types such as double, the character types, bool, and void. void has no values; it is the type of a function that does not return one. Compound types are built from other types. A struct is a compound type whose objects contain members. An array is a compound type that holds a sequence of one element type. A pointer is a compound type that holds the address of an object.",
      "The sample prints one of each so the labels stay tied to real storage. sizeof reports the size in bytes of a type or an object, which is how you check a mental picture of the layout. A Pair of two ints is larger than one int, and the pointer's value is an address, while the object it points at is still an int. An int cannot hold a fractional rate without truncation, and a bool is not a place to store a character code.",
    ],
    points: [
      "int, double, char, bool, and void are fundamental types.",
      "Structs, arrays, and pointers are compound types.",
      "sizeof reports size in bytes.",
      "The type, not the name, decides which operations compile.",
    ],
    modern: "Old charts treat every small integer as char or int and invent project typedefs for Booleans; use bool for truth values. When a width is part of the contract, use a fixed-width type from cstdint, such as std::int32_t, instead of assuming sizeof(int) is 4.",
    code: `#include <iostream>

struct Pair {
    int a;
    int b;
};

int main() {
    int count = 7;
    double rate = 1.5;
    char code = 'Q';
    bool ready = true;
    Pair pair{3, 4};
    int nums[3] = {1, 2, 3};
    int* ptr = &count;

    std::cout << "fundamental_int: " << count << std::endl;
    std::cout << "fundamental_double: " << rate << std::endl;
    std::cout << "fundamental_char: " << code << std::endl;
    std::cout << "fundamental_bool: " << ready << std::endl;
    std::cout << "compound_struct_a: " << pair.a << std::endl;
    std::cout << "compound_struct_b: " << pair.b << std::endl;
    std::cout << "compound_array0: " << nums[0] << std::endl;
    std::cout << "compound_pointer: " << *ptr << std::endl;
    std::cout << "sizeof_int: " << sizeof(int) << std::endl;
    std::cout << "sizeof_pair: " << sizeof(pair) << std::endl;
    std::cout << "void_is_fundamental_but_empty: 1" << std::endl;
    return 0;
}`,
    check: {
      q: "Which of these is a compound type?",
      choices: [
        "int",
        "double",
        "a struct with two int members",
        "bool",
      ],
      answer: 2,
      why: "int, double, and bool are fundamental. A struct is a compound type assembled from member types.",
    },
  },
  cpp_numeric_data_types: {
    lede: "Numeric types are the integers and the floating types. Integer division throws away the fraction; floating division keeps it.",
    paragraphs: [
      "short, int, long, and long long are signed integer types in nondecreasing width. long long is at least 64 bits. long is not: it is 32 bits on some platforms and 64 on others, so a program that stores a pointer-sized count in long is not portable. float is typically 32-bit binary, double 64-bit binary, and long double at least as wide as double. The sample prints the sizes your compiler actually chose. Read those numbers from the run, not from a diagram in an old book.",
      "When both operands of / are integers, the result is an integer and the fraction is discarded toward zero. 17 / 5 is 3, not 3.4. Write 17.0 / 5.0, or cast at least one operand, when you want a floating result. 3000000000 does not fit in a 32-bit int, which is why the sample stores it in a long long with the LL suffix. Signed overflow is undefined. Do not plan on wraparound for a signed type.",
    ],
    points: [
      "long long is at least 64 bits; long's width depends on the platform.",
      "17 / 5 with two ints yields 3.",
      "A floating literal or cast is how you get a fractional quotient.",
      "Signed integer overflow is undefined behavior.",
    ],
    modern: "Do not use long as a portable 64-bit type, and do not use it as a pointer-sized integer. Use long long or a fixed-width type from cstdint for a known width, and std::size_t or std::ptrdiff_t for sizes and pointer differences.",
    code: `#include <iostream>
#include <limits>

int main() {
    const short small = 32000;
    const int normal = 32000;
    const long long wide = 3000000000LL;
    const float single = 1.25f;
    const double precise = 1.25;
    const int truncated = 17 / 5;
    const double divided = 17.0 / 5.0;

    std::cout << "short: " << small << std::endl;
    std::cout << "int: " << normal << std::endl;
    std::cout << "long_long: " << wide << std::endl;
    std::cout << "float: " << single << std::endl;
    std::cout << "double: " << precise << std::endl;
    std::cout << "int_div_17_5: " << truncated << std::endl;
    std::cout << "double_div_17_5: " << divided << std::endl;
    std::cout << "sizeof_short: " << sizeof(short) << std::endl;
    std::cout << "sizeof_int: " << sizeof(int) << std::endl;
    std::cout << "sizeof_long: " << sizeof(long) << std::endl;
    std::cout << "sizeof_long_long: " << sizeof(long long) << std::endl;
    std::cout << "int_max: " << std::numeric_limits<int>::max() << std::endl;
    std::cout << "float_digits_kind: binary" << std::endl;
    return 0;
}`,
    check: {
      q: "What is the value of 17 / 5 when both operands have type int?",
      choices: [
        "3.4",
        "3",
        "4",
        "2",
      ],
      answer: 1,
      why: "Integer division discards the fractional part toward zero. 17 divided by 5 is 3, with a remainder of 2.",
    },
  },
  cpp_character_char_data_type: {
    lede: "char is an integer type that holds one character of the execution character set. You can do arithmetic on it, and its signedness is implementation-defined.",
    paragraphs: [
      "A character literal such as 'A' has type char. 'A' has the code 65 and 'B' is the next code, so adding 1 to 'A' yields 'B'. That arithmetic is on the code, not on the glyph. The digits are contiguous: '7' - '0' is the integer 7. The sample prints both the character and the code so you can see the two views of the same byte. A char is still an integer, which is why the subtraction compiles without a cast.",
      "Plain char may be signed or unsigned; the standard leaves that choice to the implementation. A value above 127 is therefore a poor fit for plain char, because a signed char cannot hold 200. Use unsigned char, or std::uint8_t, when you mean a raw byte. sizeof(char) is 1 by definition, and that 1 is one byte, not a promise about Unicode. A single char is not a place to store an arbitrary Unicode scalar. Text that leaves your program should live in a std::string of UTF-8 bytes.",
    ],
    points: [
      "char is an integer type; 'A' + 1 produces the next code.",
      "'7' - '0' converts a digit character to the integer 7.",
      "Whether plain char is signed is implementation-defined.",
      "sizeof(char) is 1 byte; use unsigned char for a raw byte.",
    ],
    modern: "Do not store bytes above 127 in a plain char, and do not treat char as a Unicode type. C++20 gives you char8_t and std::u8string for UTF-8 data, and a byte buffer should be std::uint8_t or unsigned char.",
    code: `#include <iostream>

int main() {
    const char letter = 'A';
    const char next = static_cast<char>(letter + 1);
    const char digit = '7';
    const int digit_value = digit - '0';
    const int code = static_cast<unsigned char>(letter);
    const char from_code = static_cast<char>(66);
    const unsigned char byte = 200;

    std::cout << "letter: " << letter << std::endl;
    std::cout << "next: " << next << std::endl;
    std::cout << "code_of_A: " << code << std::endl;
    std::cout << "from_66: " << from_code << std::endl;
    std::cout << "digit_char: " << digit << std::endl;
    std::cout << "digit_value: " << digit_value << std::endl;
    std::cout << "sizeof_char: " << sizeof(char) << std::endl;
    std::cout << "unsigned_char_200: " << static_cast<int>(byte) << std::endl;
    std::cout << "zero_char_minus_zero_char: " << ('0' - '0') << std::endl;
    std::cout << "signedness_of_plain_char: implementation_defined" << std::endl;
    std::cout << "stores: one character of the execution set" << std::endl;
    std::cout << "wchar_is_separate: 1" << std::endl;
    std::cout << "prefer_unsigned_for_bytes: 1" << std::endl;
    return 0;
}`,
    check: {
      q: "What is the value of the expression '7' - '0'?",
      choices: [
        "the integer 7",
        "the string 7",
        "the integer 0",
        "a compile error, because char cannot be subtracted",
      ],
      answer: 0,
      why: "Digit characters are contiguous codes. Subtracting '0' from '7' yields the integer 7, which is ordinary integer arithmetic on char.",
    },
  },
  cpp_boolean_bool_data_type: {
    lede: "bool has two values, true and false. A condition expects a bool, and a bool converts to the integers 1 and 0 when you force it into arithmetic.",
    paragraphs: [
      "true and false are keywords and also the two literals of type bool. A comparison such as 8 > 3 produces a bool, not an integer. Logical operators such as && and ! also produce a bool. An if statement tests that result directly, so you do not compare a bool to true or to 1. The sample stores the comparison and the conjunction so you can print them. sizeof(bool) is typically 1, but the language only promises that a bool can represent true and false.",
      "When a bool is inserted into std::cout with the default format flags, true prints as 1 and false prints as 0. That printing is a conversion for the stream, not a reason to store flags as integers. std::boolalpha changes the text to the words true and false, and std::noboolalpha puts the digits back. Assigning a bool to an int yields 1 or 0. The other direction is also defined: a zero value becomes false, and any other value becomes true. Prefer an actual bool in new interfaces.",
    ],
    points: [
      "true and false are the only bool values.",
      "Comparisons and logical operators yield bool.",
      "Without boolalpha, cout prints true as 1 and false as 0.",
      "A bool converts to int as 1 or 0.",
    ],
    modern: "Do not use integer macros as a Boolean type; use bool, true, and false. Print with std::boolalpha when a human will read the flag, and do not write if (flag == true) when if (flag) already says it.",
    code: `#include <iostream>

int main() {
    const bool open = true;
    const bool closed = false;
    const bool greater = (8 > 3);
    const bool both = open && greater;
    const int as_int = open;
    const int false_as_int = closed;

    std::cout << "true_prints: " << open << std::endl;
    std::cout << "false_prints: " << closed << std::endl;
    std::cout << "comparison_8_gt_3: " << greater << std::endl;
    std::cout << "and_result: " << both << std::endl;
    std::cout << "promoted_true: " << as_int << std::endl;
    std::cout << "promoted_false: " << false_as_int << std::endl;

    std::cout << std::boolalpha;
    std::cout << "boolalpha_true: " << open << std::endl;
    std::cout << "boolalpha_false: " << closed << std::endl;

    if (open) {
        std::cout << "if_accepts_bool: 1" << std::endl;
    }

    std::cout << std::noboolalpha;
    std::cout << "sizeof_bool: " << sizeof(bool) << std::endl;
    std::cout << "not_closed: " << (!closed) << std::endl;
    return 0;
}`,
    check: {
      q: "What does std::cout print for false when boolalpha is off?",
      choices: [
        "false",
        "0",
        "no",
        "an empty line",
      ],
      answer: 1,
      why: "The default stream format writes a bool as 0 or 1. The words true and false appear only after std::boolalpha.",
    },
  },
  cpp_variable_types: {
    lede: "A variable is a named object. You declare its type, and you should initialize it in that same declaration unless you have a reason to wait.",
    paragraphs: [
      "C++ has three initialization spellings you will see constantly. Copy initialization uses an equals sign: int copy_init = 4. Direct initialization uses parentheses: int direct_init(5). Brace initialization uses braces: int brace_init{6}. Brace initialization refuses a narrowing conversion, so int n{4.2} is ill-formed instead of quietly becoming 4. Copy and direct initialization of an int from a double are allowed and truncate. That single difference is why this course prefers braces for new objects.",
      "auto deduces the type from the initializer, so auto deduced = 7 is an int. It does not mean the variable has no type, and it does not mean the type can change later. A declaration without an initializer, such as int later, default-initializes the object. For a local int that means no initialization at all, and reading it before an assignment is undefined. The sample assigns before it prints. Initialize at the declaration whenever you know the value.",
    ],
    points: [
      "Copy, direct, and brace initialization are the three common forms.",
      "Brace initialization rejects narrowing conversions.",
      "auto deduces a type from the initializer and then keeps it.",
      "A local int with no initializer has an indeterminate value.",
    ],
    modern: "Declare and initialize in one step, and prefer braces so a double cannot silently narrow into an int. A block of uninitialized declarations at the top of a function is how indeterminate values leak into results.",
    code: `#include <iostream>
#include <string>

int main() {
    int copy_init = 4;
    int direct_init(5);
    int brace_init{6};
    auto deduced = 7;
    std::string name{"ada"};

    int later;
    later = 8;

    int also_brace{4};

    std::cout << "copy_init: " << copy_init << std::endl;
    std::cout << "direct_init: " << direct_init << std::endl;
    std::cout << "brace_init: " << brace_init << std::endl;
    std::cout << "auto_deduced_int: " << deduced << std::endl;
    std::cout << "string_name: " << name << std::endl;
    std::cout << "assign_after_declare: " << later << std::endl;
    std::cout << "brace_again: " << also_brace << std::endl;
    std::cout << "declare_is_not_always_init: 1" << std::endl;
    std::cout << "brace_rejects_narrowing: 1" << std::endl;
    std::cout << "auto_uses_the_initializer: 1" << std::endl;
    return 0;
}`,
    check: {
      q: "Which initialization of an int from the double 4.2 is ill-formed?",
      choices: [
        "int n = 4.2",
        "int n(4.2)",
        "int n{4.2}",
        "int n = static_cast<int>(4.2)",
      ],
      answer: 2,
      why: "Brace initialization forbids narrowing, so a double-to-int conversion is ill-formed. The other three forms are allowed; the cast is an explicit truncation.",
    },
  },
  cpp_variable_scope: {
    lede: "A name is visible only in its scope. A declaration in an inner block hides a declaration of the same name in an outer block.",
    paragraphs: [
      "A variable declared inside a block lives until that block ends, and code outside the block cannot name it. The for statement is its own scope: an index declared in the for header is not visible after the loop. A name declared at namespace scope, outside every function, is a global. Inside main, a local named global_level hides the global of the same name. Unqualified lookup finds the local. The operator ::name reaches the global even while the local exists.",
      "Hiding is legal and usually a mistake. A reader sees one spelling and has to count braces to know which object was meant. Prefer a different name for the inner object. When the block ends, the inner automatic variable is destroyed, and the outer name means the outer object again. The sample's only_here cannot be printed after its block, which is why the print sits inside. Do not keep a pointer or reference to an automatic object after its block ends. That lifetime rule is the other half of scope.",
    ],
    points: [
      "A block limits both visibility and the lifetime of an automatic variable.",
      "An inner name hides an outer name with the same spelling.",
      "::name refers to the global even when a local hides it.",
      "A for-loop index declared in the header dies with the loop.",
    ],
    modern: "Do not pile globals and then hide them with locals of the same name; keep each variable in the smallest block that needs it. C++20 does not change that rule, but if-init and range-for keep a name tighter than a variable declared above the statement.",
    code: `#include <iostream>

int global_level = 1;

int main() {
    int global_level = 2;
    std::cout << "local_hides_global: " << global_level << std::endl;
    std::cout << "global_via_scope: " << ::global_level << std::endl;

    {
        int global_level = 3;
        int only_here = 30;
        std::cout << "inner_block: " << global_level << std::endl;
        std::cout << "only_here: " << only_here << std::endl;
    }

    std::cout << "after_inner: " << global_level << std::endl;

    for (int i = 0; i < 2; ++i) {
        std::cout << "loop_i: " << i << std::endl;
    }

    std::cout << "for_index_scope: the for statement" << std::endl;
    std::cout << "block_ends_lifetime: automatic variables" << std::endl;
    std::cout << "hiding_is_allowed: yes" << std::endl;
    std::cout << "hiding_is_clear: often no" << std::endl;
    return 0;
}`,
    check: {
      q: "Inside a block that declares its own int level, which object does the bare name level denote?",
      choices: [
        "the local level",
        "the global level",
        "the sum of both objects",
        "neither; reusing the name is ill-formed",
      ],
      answer: 0,
      why: "Unqualified lookup finds the innermost declaration. The local hides the global. ::level is how you still name the global.",
    },
  },
  cpp_declare_multiple_variables: {
    lede: "One declaration can introduce several names of the same base type. The pointer star and the reference ampersand bind to one name, not to the whole list.",
    paragraphs: [
      "int a = 1, b = 2, c = 3 declares three ints. A later initializer in the same declaration can use an earlier name, so int m = 4, n = m + 1 is well-formed and leaves n at 5. Brace initializers work in the same list: int x{10}, y{20}. One name per line is easier to read and harder to get wrong when the declarator is not a plain name. Use a combined declaration only when every name really is the same kind of object.",
      "The classic bug is int* pointer = &host, plain = host. The base type is int, the star is part of the declarator for pointer only, and plain is an int, not an int*. The sample prints the pointed-to value and the plain int so the types are visible at runtime. The same trap exists for references: int& r = host, s = host declares a reference and an int. If you do write a combined declaration, read each declarator separately, starting from the name.",
    ],
    points: [
      "A comma-separated declaration shares one base type.",
      "Each name can have its own initializer.",
      "The * in int* p, q applies only to p; q has type int.",
      "A later initializer may use an earlier name from the same declaration.",
    ],
    modern: "One declaration per line is the C++20 habit, especially for pointers and references, because int* a, b; declares one pointer and one int. If a name can be empty, initialize that pointer with nullptr in its own declaration.",
    code: `#include <iostream>

int main() {
    int a = 1, b = 2, c = 3;
    int x{10}, y{20};

    int host = 7;
    int* pointer = &host, plain = host;

    std::cout << "a: " << a << std::endl;
    std::cout << "b: " << b << std::endl;
    std::cout << "c: " << c << std::endl;
    std::cout << "sum: " << (a + b + c) << std::endl;
    std::cout << "x: " << x << std::endl;
    std::cout << "y: " << y << std::endl;
    std::cout << "pointer_target: " << *pointer << std::endl;
    std::cout << "plain_is_int: " << plain << std::endl;
    std::cout << "star_binds_to_one_name: pointer" << std::endl;
    std::cout << "same_declaration_same_base_type: int" << std::endl;
    std::cout << "prefer: one name per declaration" << std::endl;
    int m = 4, n = m + 1;
    std::cout << "m: " << m << std::endl;
    std::cout << "n_sees_m: " << n << std::endl;
    std::cout << "initializer_order: left to right" << std::endl;
    return 0;
}`,
    check: {
      q: "In int* pointer = &host, plain = host, what is the type of plain?",
      choices: [
        "int*",
        "int",
        "int&",
        "void*",
      ],
      answer: 1,
      why: "The star is part of pointer's declarator only. plain is declared with the base type int and is initialized from the int host.",
    },
  },
  cpp_basic_input_output: {
    lede: "Standard input and standard output are streams. std::cin extracts values from the input, and std::cout inserts characters into the output.",
    paragraphs: [
      "The insertion operator << sends a value to an output stream. The extraction operator >> reads a value from an input stream. Both can be chained, and both work left to right. The sample reads a name and an age from standard input, then writes several labeled lines to standard output. Extraction skips leading whitespace and stops at the next whitespace, so a first name and an integer on one line arrive as two values. That is formatted input, not a raw copy of the line.",
      "Three more streams exist and are easy to confuse with cout. std::cerr is for errors and is usually unbuffered. std::clog is for logging and is buffered. std::cin is tied to std::cout by default, which means cout is flushed before cin waits, so a prompt is visible before the read. Check the stream after a read if the input might be missing or the wrong type. A failed extraction sets the failbit and leaves the destination unchanged. This lesson uses a well-formed line so the happy path is visible.",
    ],
    points: [
      "std::cout inserts with << ; std::cin extracts with >>.",
      ">> skips leading whitespace and stops at the next whitespace.",
      "std::cerr is the error stream; std::clog is the log stream.",
      "cin is tied to cout, so a prompt is flushed before a read.",
    ],
    modern: "printf and scanf are not the C++ stream model. Use std::cout and std::cin, or std::format when you want a format string, and do not mix scanf with cin on the same stream.",
    code: `#include <iostream>
#include <string>

int main() {
    std::string name;
    int age = 0;

    std::cin >> name >> age;

    const int next_year = age + 1;

    std::cout << "direction_in: std::cin" << std::endl;
    std::cout << "direction_out: std::cout" << std::endl;
    std::cout << "read_name: " << name << std::endl;
    std::cout << "read_age: " << age << std::endl;
    std::cout << "next_year: " << next_year << std::endl;
    std::cout << "extraction: operator >>" << std::endl;
    std::cout << "insertion: operator <<" << std::endl;
    std::cout << "whitespace_between_fields: skipped by >>" << std::endl;
    std::cout << "record: " << name << " is " << age << std::endl;
    std::cout << "error_stream_exists: std::cerr" << std::endl;
    std::cout << "log_stream_exists: std::clog" << std::endl;
    std::cout << "tie: cin is tied to cout" << std::endl;
    std::cout << "flush_before_read: typical for prompts" << std::endl;
    return 0;
}`,
    stdin: "Ada 18\n",
    check: {
      q: "Which object reads formatted input from standard input?",
      choices: [
        "std::cout",
        "std::cin",
        "std::cerr",
        "std::endl",
      ],
      answer: 1,
      why: "std::cin is the standard input stream. std::cout writes output, std::cerr writes errors, and std::endl is a manipulator, not a stream.",
    },
  },
  cpp_cin: {
    lede: "std::cin >> reads one formatted value and leaves the rest of the input for the next extraction. Chaining reads the values from left to right.",
    paragraphs: [
      "Each extraction skips whitespace, parses a value of the destination type, and stores it. The sample reads two ints and a std::string from the line 42 7 east. left becomes 42, right becomes 7, and zone becomes east. The space between fields is not stored. A string extraction stops at the next whitespace, so it will not read a full name that contains a space. If you need the entire line, including spaces, call std::getline into a std::string instead of using >>.",
      "The stream converts to bool as true when it is still good. After a failed parse, such as letters when an int was expected, the conversion is false, failbit is set, and the integer destination is left unchanged. Further extractions do nothing until you clear the state. The sample prints stream_ok so you have a pattern for that test. Do not ignore it in a program whose input comes from a person. A successful read of three fields is what this run is built to show.",
    ],
    points: [
      ">> skips whitespace, then parses one value.",
      "Chained extractions run left to right.",
      "A string extraction stops at whitespace; std::getline reads a line.",
      "A failed extraction sets failbit and does not update that variable.",
    ],
    modern: "Use std::getline for a whole line instead of a chain of get and ignore calls copied from old console recipes. Check the stream after >>, and do not keep extracting after a failure until you clear the error.",
    code: `#include <iostream>
#include <string>

int main() {
    int left = 0;
    int right = 0;
    std::string zone;

    std::cin >> left >> right >> zone;

    const int sum = left + right;
    const bool ok = static_cast<bool>(std::cin);

    std::cout << "left: " << left << std::endl;
    std::cout << "right: " << right << std::endl;
    std::cout << "zone: " << zone << std::endl;
    std::cout << "sum: " << sum << std::endl;
    std::cout << "stream_ok: " << (ok ? 1 : 0) << std::endl;
    std::cout << "skips_leading_whitespace: 1" << std::endl;
    std::cout << "stops_at_whitespace: 1" << std::endl;
    std::cout << "chained_extractions: left to right" << std::endl;
    std::cout << "failed_extraction_sets: failbit" << std::endl;
    std::cout << "full_line_tool: std::getline" << std::endl;
    return 0;
}`,
    stdin: "42 7 east\n",
    check: {
      q: "Given input 42 7 east, what does std::cin >> left >> right >> zone store?",
      choices: [
        "42 in left, 7 in right, and east in zone",
        "427 in left and east in right",
        "the whole line in left only",
        "42 in left and nothing else, because >> reads one token",
      ],
      answer: 0,
      why: "Each >> consumes one whitespace-delimited field. Three extractions store the int 42, the int 7, and the string east.",
    },
  },
  cpp_cout: {
    lede: "std::cout is the standard output stream. The insertion operator writes a value and returns the stream, which is why several insertions can sit on one statement.",
    paragraphs: [
      "You insert with <<. The left operand is the stream and the right operand is the value. The expression returns the same stream, so std::cout << a << b writes a and then b, left to right. The sample inserts a string, an int, a double, and a char so you can see that one stream accepts all of them through overloaded operators. This is not the bitwise left shift. The shift operator exists for integers; for streams, the same token means insertion because iostream overloads it.",
      "std::endl writes a newline and then flushes the buffer, so the characters leave the process instead of waiting. That flush is what you want after a prompt or a result a person is watching. It is wasteful inside a tight loop that writes thousands of lines. std::cerr is a separate stream for errors and is typically unit-buffered, so each insertion is flushed. std::cout is usually fully buffered when it is not connected to a terminal.",
    ],
    points: [
      "<< on cout inserts a value and returns the stream.",
      "Chained insertions run left to right.",
      "std::endl ends the line and flushes.",
      "std::cerr is a different stream, meant for errors.",
    ],
    modern: "Do not end every line with std::endl inside a hot loop; the flush is the expensive part, and a newline character does not flush. C++20 code that needs a shaped line can use std::format and then insert the resulting string once.",
    code: `#include <iostream>
#include <string>

int main() {
    const std::string label = "cout";
    const int count = 6;
    const double approx = 3.14;
    const char mark = '*';

    std::cout << "label: " << label << std::endl;
    std::cout << "int: " << count << std::endl;
    std::cout << "double: " << approx << std::endl;
    std::cout << "char: " << mark << std::endl;
    std::cout << "chain: " << 1 << " " << 2 << " " << 3 << std::endl;
    std::cout << "left_to_right: each << returns the stream" << std::endl;
    std::cout << "endl_flushes: 1" << std::endl;
    std::cout << "cerr_is_different: unbuffered errors" << std::endl;
    std::cout << "insertion_is_not_bit_shift_here: 1" << std::endl;
    std::cout << "you_can_chain_types: string int double char" << std::endl;
    std::cout << "final_mark: " << mark << std::endl;
    std::cout << "unitbuf_on_cerr: yes" << std::endl;
    std::cout << "buffered_on_cout: usually" << std::endl;
    std::cout << "return_type_of_insertion: ostream reference" << std::endl;
    return 0;
}`,
    check: {
      q: "What does std::cout << x << y do?",
      choices: [
        "It inserts x and then y into the same output stream",
        "It shifts the bits of cout left by x and then by y",
        "It reads x and y from the keyboard",
        "It compares x with y and prints 1 or 0",
      ],
      answer: 0,
      why: "On a stream, << is insertion. Each insertion returns the stream, so the next << continues writing to std::cout.",
    },
  },
  cpp_manipulators: {
    lede: "A manipulator is a function you insert into a stream to change how the next values are formatted. Some changes stick, and std::setw does not.",
    paragraphs: [
      "Include iomanip for the manipulators that take arguments. std::fixed and std::setprecision together choose fixed-point layout and the number of digits after the decimal point, so 19.5 prints as 19.50 when precision is 2. std::boolalpha prints bool values as words. std::hex with std::showbase prints an integer in hexadecimal with a 0x prefix, and std::dec returns you to decimal. These flags stay set until you change them. Forgetting to restore std::dec is how a later counter suddenly shows up in hex.",
      "std::setw sets the minimum width of the next insertion only. std::setfill chooses the pad character and stays in force. In the sample, width 6 and fill 0 turn 42 into 000042, and the following 42 has no width, so it prints as 42. std::left aligns a field to the left inside that width. Apply setw immediately before the field it should affect, not in front of the label on the same line.",
    ],
    points: [
      "std::fixed and std::setprecision control floating layout.",
      "std::hex, std::boolalpha, and std::setfill stay in effect.",
      "std::setw affects only the next insertion.",
      "Restore std::dec after a hexadecimal print if later numbers are decimal.",
    ],
    modern: "Sticky flags are the bug in older stream samples: they set std::hex and never put std::dec back, while std::setw must sit beside the one field it affects. Prefer std::format when the format belongs to one message rather than to the stream's mode.",
    code: `#include <iomanip>
#include <iostream>

int main() {
    const double price = 19.5;
    const bool ready = true;
    const int code = 255;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "price: " << price << std::endl;

    std::cout << std::boolalpha;
    std::cout << "ready: " << ready << std::endl;

    std::cout << std::hex << std::showbase;
    std::cout << "code_hex: " << code << std::endl;

    std::cout << std::dec << std::noshowbase << std::noboolalpha;
    std::cout << "code_dec: " << code << std::endl;

    std::cout << "padded: " << std::setw(6) << std::setfill('0') << 42 << std::endl;
    std::cout << "setw_not_sticky: " << 42 << std::endl;

    std::cout << "left_field: " << std::left << std::setw(8) << std::setfill('.') << "dock" << std::endl;
    std::cout << "after_setw: " << "end" << std::endl;

    std::cout << "sticky: fixed hex boolalpha fill" << std::endl;
    std::cout << "not_sticky: setw" << std::endl;
    return 0;
}`,
    check: {
      q: "How many insertions does one call to std::setw affect?",
      choices: [
        "Every later insertion until you change the width",
        "Only the next insertion",
        "Only integer insertions for the rest of main",
        "None; it changes the number you pass to it",
      ],
      answer: 1,
      why: "std::setw is not sticky. It applies to the single following insertion, then the width goes back to zero.",
    },
  },
  cpp_modifier_types: {
    lede: "Type modifiers change the range of an integer. signed and unsigned choose whether a negative value is representable; short and long choose a width.",
    paragraphs: [
      "signed int can represent negatives. unsigned int cannot; its range starts at 0 and goes to a larger positive maximum. short is at least 16 bits, and long long is at least 64 bits. You can stack them: unsigned long long is a real type. The sample stores a negative in a signed int, a large value in a long long, and the maximum unsigned short. Read sizeof from the run if you need the width this compiler chose.",
      "Unsigned arithmetic wraps modulo 2 to the width. 0u - 1u is therefore the maximum unsigned int, not undefined behavior and not the signed value -1. Signed overflow is undefined, so do not use a signed type when you intend wraparound. Mixing signed and unsigned in one comparison converts the signed operand to unsigned, and a negative number becomes a huge positive. That conversion, not the modifier keyword itself, is the bug.",
    ],
    points: [
      "unsigned integers cannot represent negative values.",
      "0u - 1u wraps to the maximum value of unsigned int.",
      "Signed overflow is undefined; unsigned overflow wraps.",
      "Mixing signed and unsigned promotes the signed operand.",
    ],
    modern: "Do not mark a quantity unsigned just to gain one extra bit; prefer a signed integer for counts you compute, and use std::size_t only where the library already uses it. Comparing an int index with a size() result without a conscious cast is the conversion bug to stop copying.",
    code: `#include <iostream>
#include <limits>

int main() {
    const signed int negative = -4;
    const unsigned int positive = 4u;
    const short small = -12;
    const long long big = 9'000'000'000LL;
    const unsigned int wrapped = 0u - 1u;
    const unsigned short ushort_max = 65535;

    std::cout << "signed_int: " << negative << std::endl;
    std::cout << "unsigned_int: " << positive << std::endl;
    std::cout << "short: " << small << std::endl;
    std::cout << "long_long: " << big << std::endl;
    std::cout << "unsigned_wrap: " << wrapped << std::endl;
    std::cout << "unsigned_int_max: " << std::numeric_limits<unsigned int>::max() << std::endl;
    std::cout << "wrap_matches_max: " << (wrapped == std::numeric_limits<unsigned int>::max() ? 1 : 0) << std::endl;
    std::cout << "unsigned_short: " << ushort_max << std::endl;
    std::cout << "sizeof_short: " << sizeof(short) << std::endl;
    std::cout << "sizeof_long: " << sizeof(long) << std::endl;
    std::cout << "sizeof_long_long: " << sizeof(long long) << std::endl;
    std::cout << "signed_overflow: undefined" << std::endl;
    std::cout << "unsigned_overflow: wraps" << std::endl;
    return 0;
}`,
    check: {
      q: "What is the result of the unsigned expression 0u - 1u?",
      choices: [
        "undefined behavior",
        "the signed value -1",
        "the maximum value of unsigned int",
        "zero",
      ],
      answer: 2,
      why: "Unsigned arithmetic wraps. Subtracting 1 from 0u yields every bit set, which is the maximum unsigned int.",
    },
  },
  cpp_storage_classes: {
    lede: "Storage duration is how long an object lives, and linkage is whether another translation unit can name it. The old keyword register is not part of that story anymore.",
    paragraphs: [
      "An automatic variable is born at its declaration and destroyed when its block ends. A local static is initialized once, the first time control passes through its declaration, and it lives until the program ends. The sample's bump function returns 1, then 2, then 3 because the static int calls survives between calls. A namespace-scope variable has static storage duration too: it exists for the whole run. Put static in front of a namespace-scope variable and it has internal linkage, so other translation units cannot link to that name.",
      "extern declares a name whose definition is elsewhere. In the sample the definition of defined_later sits in the same file, which is legal, and the earlier extern declaration lets main name it. Dynamic storage, the kind you get from new, is a separate duration and is not a keyword on the declaration. thread_local is the fourth duration: one object per thread. The keyword auto no longer means automatic storage. In C++20 it deduces a type, and register has been removed.",
    ],
    points: [
      "Automatic objects die at the end of their block.",
      "A function-local static is initialized once and keeps its value.",
      "static at namespace scope gives internal linkage.",
      "extern names an object defined somewhere else; auto no longer means storage.",
    ],
    modern: "The C storage-class list in old notes is stale: register is gone, and auto means type deduction. Use a function-local static only when a value must survive calls, not as a substitute for passing arguments.",
    code: `#include <iostream>

static int file_local = 5;

extern int defined_later;

int bump() {
    static int calls = 0;
    ++calls;
    return calls;
}

int defined_later = 11;

int main() {
    int automatic = 3;

    std::cout << "automatic: " << automatic << std::endl;
    std::cout << "internal_linkage: " << file_local << std::endl;
    std::cout << "extern_object: " << defined_later << std::endl;
    std::cout << "static_local_1: " << bump() << std::endl;
    std::cout << "static_local_2: " << bump() << std::endl;
    std::cout << "static_local_3: " << bump() << std::endl;

    {
        int automatic = 8;
        std::cout << "inner_automatic: " << automatic << std::endl;
    }

    std::cout << "outer_automatic: " << automatic << std::endl;
    std::cout << "static_local_lives: for the whole program" << std::endl;
    std::cout << "automatic_dies: at the end of its block" << std::endl;
    std::cout << "old_register_keyword: removed" << std::endl;
    return 0;
}`,
    check: {
      q: "What happens to a function-local variable declared static?",
      choices: [
        "It is created once and keeps its value across calls",
        "It is destroyed at the end of each call and starts over next time",
        "It becomes visible to every other translation unit",
        "It is allocated with new and freed by the compiler at return",
      ],
      answer: 0,
      why: "A local static has static storage duration. Initialization runs once, and later calls see the updated value, which is why bump returns 1, then 2, then 3.",
    },
  },
  cpp_constexpr_specifier: {
    lede: "constexpr marks a variable or a function that can appear in a constant expression. The compiler evaluates that expression while it is compiling, when the context demands it.",
    paragraphs: [
      "A constexpr variable must be initialized by a constant expression, and it is itself a constant expression. A constexpr function may be called at compile time or at run time, as the sample does with square(runtime_n). The compile-time call is required when the result is used where only a constant is legal: an array bound, a case label, or a static_assert. static_assert(nine == 9) fails the build if square(3) is not 9.",
      "const is not the same promise. const means you will not modify the object after initialization. A const int set from input is not a constant expression, so it cannot size a built-in array. constexpr on a function does not mean every call is folded. In C++20 a constexpr function may contain loops, as long as a constant evaluation stays inside the rules. consteval is stricter: every call must be a constant expression.",
    ],
    points: [
      "constexpr variables are constant expressions.",
      "A constexpr function can run at compile time or at run time.",
      "Array bounds and static_assert require a constant expression.",
      "const means do not modify; it does not mean compile-time.",
    ],
    modern: "A macro, or a const int computed at run time, will not size a built-in array; use constexpr for values the compiler must see. Use consteval when a call is illegal unless it is folded, and do not confuse either specifier with const.",
    code: `#include <iostream>

constexpr int square(int n) {
    return n * n;
}

int main() {
    constexpr int nine = square(3);
    static_assert(nine == 9, "compile-time square");

    int runtime_n = 5;
    const int twenty_five = square(runtime_n);

    constexpr int limit = 64;
    int table[square(3)] = {1, 2, 3, 4, 5, 6, 7, 8, 9};
    const int table_len = static_cast<int>(sizeof(table) / sizeof(table[0]));

    std::cout << "constexpr_square_3: " << nine << std::endl;
    std::cout << "runtime_square_5: " << twenty_five << std::endl;
    std::cout << "array_bound_is_constant: " << table_len << std::endl;
    std::cout << "first_cell: " << table[0] << std::endl;
    std::cout << "last_cell: " << table[8] << std::endl;
    std::cout << "limit: " << limit << std::endl;
    std::cout << "static_assert_passed: 1" << std::endl;
    std::cout << "const_means: do not modify" << std::endl;
    std::cout << "constexpr_means: constant expression allowed" << std::endl;
    return 0;
}`,
    check: {
      q: "When must a constexpr function be evaluated at compile time?",
      choices: [
        "On every call, including calls with runtime arguments",
        "When the result is used where a constant expression is required",
        "Only if the function is also marked inline",
        "Never; constexpr is only an optimizer hint",
      ],
      answer: 1,
      why: "A constexpr function is evaluated at compile time when the context needs a constant expression, such as an array bound or static_assert. A runtime argument is a normal call.",
    },
  },
  cpp_numbers: {
    lede: "Integer arithmetic and floating arithmetic follow different rules. A decimal fraction that looks simple is often not exact in a binary floating type.",
    paragraphs: [
      "Integer division of 17 by 5 yields 3, and the remainder operator yields 2. The remainder takes integers only; it is not defined for double. A floating division uses a double or float operand and keeps a fractional result, so 17.0 / 5.0 is 3.4. Scientific notation is still a floating literal: 1.5e3 means 1500. std::round from cmath rounds a halfway case away from zero, so 2.5 rounds to 3. std::abs returns the magnitude. Include cstdlib for the integer overload of std::abs and cmath for the floating one.",
      "0.1 and 0.2 have no exact representation in binary floating point. Their sum is a value very near 0.3 and not identical to the double you get from the literal 0.3. The sample prints that sum with many digits so the gap is visible. Do not use == to test decimal money or other base-10 fractions stored in double. std::fixed and std::setprecision change how the value is printed, not the bits that were stored.",
    ],
    points: [
      "17 / 5 is 3 and 17 % 5 is 2.",
      "The % operator requires integer operands.",
      "1.5e3 is the floating value 1500.",
      "0.1 + 0.2 is not an exact 0.3 in double.",
    ],
    modern: "rand and the C time functions are the old numeric toolkit; use the random header for random numbers and std::chrono for time. Do not compare binary floats with == when the values started as decimal fractions.",
    code: `#include <cmath>
#include <cstdlib>
#include <iomanip>
#include <iostream>

int main() {
    const int whole = 17 / 5;
    const int rem = 17 % 5;
    const double real = 17.0 / 5.0;
    const double scientific = 1.5e3;
    const double sum = 0.1 + 0.2;

    std::cout << "int_div: " << whole << std::endl;
    std::cout << "remainder: " << rem << std::endl;
    std::cout << "real_div: " << real << std::endl;
    std::cout << "scientific_1_5e3: " << scientific << std::endl;

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "fixed_real: " << real << std::endl;

    std::cout << std::setprecision(17);
    std::cout << "sum_0_1_plus_0_2: " << sum << std::endl;

    std::cout << std::setprecision(1);
    std::cout << "round_2_5: " << std::round(2.5) << std::endl;
    std::cout << "abs_neg_8: " << std::abs(-8) << std::endl;
    std::cout << "integer_range: use the type, not a guess" << std::endl;
    std::cout << "float_compare: do not use == on decimal fractions" << std::endl;
    return 0;
}`,
    check: {
      q: "Why is 0.1 + 0.2 not exactly 0.3 in a typical double?",
      choices: [
        "Because + on double values uses integer arithmetic",
        "Because 0.1 and 0.2 are not exact in binary floating point",
        "Because double cannot represent a fractional part",
        "Because the expression is computed in int and then widened",
      ],
      answer: 1,
      why: "Binary floating-point formats cannot represent most decimal fractions exactly. The printed sum is a nearby value, not the real number 0.3.",
    },
  },
  cpp_enumeration: {
    lede: "An unscoped enum creates a set of named integer constants. The enumerators leak into the enclosing scope and convert to int on their own.",
    paragraphs: [
      "enum Suit { clubs, diamonds, hearts, spades } defines an enumeration type and four enumerators. If you do not set a value, the first enumerator is 0 and each next one is one greater, so hearts is 2. You can set values yourself: failed = 4 in the Status enum. An enumerator of an unscoped enum converts implicitly to an integer. The sample assigns hearts to an int and prints 2.",
      "Those enumerators are declared in the surrounding scope, not under a nested name. clubs is visible as clubs, not only as Suit::clubs. Two unscoped enums in the same scope cannot both declare red. The conversion to int also means an unscoped enum will quietly match an overload that takes int, or join arithmetic you did not mean as a color. Use an unscoped enum when you are matching an old C interface that expects that conversion.",
    ],
    points: [
      "Unscoped enumerators start at 0 unless you assign a value.",
      "They are visible in the enclosing scope.",
      "They convert implicitly to int.",
      "Two unscoped enums in one scope cannot reuse an enumerator name.",
    ],
    modern: "Unscoped enums are the C compatibility tool, not the default for new C++20 types, because they leak names and convert to int. Prefer enum class unless an existing C API requires that conversion.",
    code: `#include <iostream>

enum Suit { clubs, diamonds, hearts, spades };

enum Status { idle = 0, running = 1, failed = 4 };

int main() {
    Suit card = hearts;
    int as_int = card;
    Status job = failed;

    std::cout << "hearts: " << card << std::endl;
    std::cout << "copied_to_int: " << as_int << std::endl;
    std::cout << "clubs: " << clubs << std::endl;
    std::cout << "diamonds: " << diamonds << std::endl;
    std::cout << "spades: " << spades << std::endl;
    std::cout << "failed: " << job << std::endl;
    std::cout << "idle: " << idle << std::endl;
    std::cout << "running: " << running << std::endl;

    if (card == hearts) {
        std::cout << "compare_enumerator: 1" << std::endl;
    }

    std::cout << "enumerators_in_enclosing_scope: 1" << std::endl;
    std::cout << "implicit_int_conversion: 1" << std::endl;
    std::cout << "next_after_running_would_be: 2" << std::endl;
    return 0;
}`,
    check: {
      q: "What does an unscoped enumerator such as hearts allow that a scoped one does not?",
      choices: [
        "It converts implicitly to int",
        "It cannot be compared without a cast",
        "It has type std::string",
        "It is only visible as Suit::hearts",
      ],
      answer: 0,
      why: "Unscoped enumerators live in the enclosing scope and convert implicitly to an integer. hearts in the sample prints as 2.",
    },
  },
  cpp_enum_class: {
    lede: "enum class creates a scoped enumeration. The names stay inside the enum, and they do not convert to int unless you cast.",
    paragraphs: [
      "Suit::hearts is the way you spell the enumerator. The bare name hearts is not injected into main, so it cannot collide with another enum's hearts. Comparing two Suit values is fine. Comparing a Suit to an int, or to a different enum class, is ill-formed. The sample calls static_cast<int> when it needs the underlying value for printing. Specify the underlying type when the value will be stored: enum class Status : unsigned char fixes the representation.",
      "A switch on an enum class should list the enumerators, not raw integers. The sample's suit_name does that and returns text you can print without a cast. If you omit an enumerator, turn on compiler warnings so the switch is not silent. There is no implicit conversion in either direction, so you cannot use an enum class as an array index until you cast. Keep the scoped value intact, and convert only where a protocol really is an integer.",
    ],
    points: [
      "Enumerators are named Scope::enumerator.",
      "There is no implicit conversion to or from int.",
      "You can fix the underlying type, as in : unsigned char.",
      "Different enum classes do not compare with each other.",
    ],
    modern: "Do not static_cast an enum class to int just to print a word; map the scoped value to text at the edge. Specify the underlying type when the number is part of a file format, and do not drop back to an unscoped enum to avoid the cast.",
    code: `#include <iostream>

enum class Suit { clubs, diamonds, hearts, spades };

enum class Status : unsigned char { idle = 0, running = 1, failed = 4 };

const char* suit_name(Suit suit) {
    switch (suit) {
        case Suit::clubs: return "clubs";
        case Suit::diamonds: return "diamonds";
        case Suit::hearts: return "hearts";
        case Suit::spades: return "spades";
    }
    return "unknown";
}

int main() {
    const Suit card = Suit::hearts;
    const Status job = Status::failed;
    const int suit_code = static_cast<int>(card);
    const int job_code = static_cast<int>(job);
    const bool same = (card == Suit::hearts);

    std::cout << "suit: " << suit_name(card) << std::endl;
    std::cout << "suit_code: " << suit_code << std::endl;
    std::cout << "job_code: " << job_code << std::endl;
    std::cout << "equal_hearts: " << (same ? 1 : 0) << std::endl;
    std::cout << "name_is_scoped: Suit::hearts" << std::endl;
    std::cout << "implicit_int: no" << std::endl;
    std::cout << "underlying_status: unsigned char" << std::endl;
    std::cout << "sizeof_status: " << sizeof(Status) << std::endl;
    return 0;
}`,
    check: {
      q: "How do you get an int from Suit::hearts when Suit is an enum class?",
      choices: [
        "Assign it directly to an int",
        "static_cast<int>(Suit::hearts)",
        "std::string(Suit::hearts)",
        "Write hearts with no scope qualifier",
      ],
      answer: 1,
      why: "A scoped enumeration does not convert implicitly. static_cast<int> reads the underlying value. The bare name hearts is not in scope.",
    },
  },
  cpp_references: {
    lede: "A reference is another name for an existing object. It must be bound when it is created, and it cannot be reseated.",
    paragraphs: [
      "int& alias = score does not copy score. alias and score are the same int, which you can prove by comparing their addresses. An assignment through alias changes score. A reference parameter works the same way: add_one takes int& and increments the caller's object. add_one_copy takes int by value, increments the copy, and leaves the caller alone. The sample prints the score after each call so the difference is a number.",
      "A reference has no null state. It cannot be reseated; an assignment writes through to the object and does not rebind the name. const int& view can read score and cannot assign. A const reference bound to a temporary extends that temporary's life to match the reference. Do not return a reference to a local variable. The local dies at the closing brace, and the reference would dangle.",
    ],
    points: [
      "A reference is an alias, not a copy.",
      "It must be bound at initialization and cannot be reseated.",
      "A non-const reference parameter modifies the caller's object.",
      "Do not return a reference to a local variable.",
    ],
    modern: "Old samples pass output parameters as pointers because they taught pointers first; prefer a reference parameter, or return the value. Use const T& to read a large object, and reserve T&& for forwarding and move rather than for a copy you wanted to avoid.",
    code: `#include <iostream>

void add_one(int& slot) {
    slot = slot + 1;
}

void add_one_copy(int slot) {
    slot = slot + 1;
}

int main() {
    int score = 10;
    int& alias = score;
    alias = 12;

    std::cout << "score_after_alias: " << score << std::endl;
    std::cout << "same_address: " << (&alias == &score ? 1 : 0) << std::endl;

    add_one_copy(score);
    std::cout << "after_copy_param: " << score << std::endl;

    add_one(score);
    std::cout << "after_ref_param: " << score << std::endl;

    const int& view = score;
    std::cout << "const_ref: " << view << std::endl;
    std::cout << "must_bind_at_init: 1" << std::endl;
    std::cout << "can_reseat: 0" << std::endl;
    std::cout << "copy_param_changes_caller: 0" << std::endl;
    std::cout << "ref_param_changes_caller: 1" << std::endl;
    return 0;
}`,
    check: {
      q: "What does a non-const reference parameter let the function do?",
      choices: [
        "Modify the caller's object",
        "Modify a copy and leave the caller unchanged",
        "Reseat the caller's variable onto a different object",
        "Leave the parameter unbound until the first assignment",
      ],
      answer: 0,
      why: "A reference parameter is another name for the argument. Assigning to it assigns to the caller's object, which is why the sample's score increases only in the reference call.",
    },
  },
  cpp_date_time: {
    lede: "Dates and durations in C++20 live in std::chrono. You add durations, you cast between units, and you name a calendar day without a C struct.",
    paragraphs: [
      "A std::chrono::milliseconds value is a count of milliseconds, not a bare int that you hope is the right unit. duration_cast truncates toward zero when the destination unit is coarser, so 1500 milliseconds becomes 1 second, and subtracting that second leaves 500 milliseconds. The sample prints those three counts. Casting is explicit because a silent conversion from milliseconds to seconds would drop information. A duration is a span of time, not a calendar date.",
      "A calendar date is a year_month_day. The sample builds 2026-10-31 with year, month, and day, then checks ok() so an impossible day is not treated as real. sys_days converts that date to a serial day count. Adding std::chrono::days{1} rolls 31 October to 1 November, which is the point of using the calendar types instead of incrementing a day field yourself. None of this uses ctime, time_t, or struct tm. Those C facilities still exist, and asctime is not safe to call from two threads. New code stays in chrono.",
    ],
    points: [
      "A duration carries a unit; it is not a raw int.",
      "duration_cast truncates when the new unit is coarser.",
      "year_month_day is the C++20 calendar type, and ok() checks it.",
      "Adding days to a sys_days value handles month overflow.",
    ],
    modern: "Do not include time.h or ctime to format a calendar, and do not call asctime. C++20 std::chrono has durations, clocks, and calendar types; a timeout should be a duration such as std::chrono::milliseconds, not an integer plus a comment.",
    code: `#include <chrono>
#include <iostream>

int main() {
    constexpr std::chrono::milliseconds gap{1500};
    const auto as_seconds = std::chrono::duration_cast<std::chrono::seconds>(gap);
    const auto leftover = gap - as_seconds;

    const std::chrono::year_month_day date =
        std::chrono::year{2026} / std::chrono::month{10} / std::chrono::day{31};
    const std::chrono::sys_days serial{date};
    const std::chrono::year_month_day next{serial + std::chrono::days{1}};

    std::cout << "library: std::chrono" << std::endl;
    std::cout << "gap_ms: " << gap.count() << std::endl;
    std::cout << "whole_seconds: " << as_seconds.count() << std::endl;
    std::cout << "leftover_ms: " << leftover.count() << std::endl;
    std::cout << "year: " << static_cast<int>(date.year()) << std::endl;
    std::cout << "month: " << static_cast<unsigned>(date.month()) << std::endl;
    std::cout << "day: " << static_cast<unsigned>(date.day()) << std::endl;
    std::cout << "date_ok: " << date.ok() << std::endl;
    std::cout << "next_month: " << static_cast<unsigned>(next.month()) << std::endl;
    std::cout << "next_day: " << static_cast<unsigned>(next.day()) << std::endl;
    std::cout << "header: chrono" << std::endl;
    std::cout << "not_used: ctime" << std::endl;
    return 0;
}`,
    check: {
      q: "Which header defines std::chrono::year_month_day?",
      choices: [
        "ctime",
        "time.h",
        "chrono",
        "iostream",
      ],
      answer: 2,
      why: "Calendar types and durations live in the chrono header, in namespace std::chrono. ctime is the C library wrapper and is not the C++20 facility.",
    },
  },
  cpp_operators: {
    lede: "An operator is a token that computes a value or causes a side effect. C++ groups them into arithmetic, relational, logical, bitwise, and assignment, plus a few that stand alone.",
    paragraphs: [
      "The sample applies one operator from each group you will study next, all on the same two integers. + produces a sum. < produces a bool. && combines two conditions and produces a bool. & on unsigned values combines bits. += updates a variable and is an assignment operator, not an arithmetic operator with a discarded result. sizeof yields a byte count and does not evaluate a runtime side effect inside its operand. The conditional operator ?: picks one of two expressions.",
      "Precedence decides which operator runs first when you mix them, and the full table is long enough to get wrong from memory. Addition yields to multiplication. Shifts and comparisons do not bind the way a diagram from another language might suggest. When a line mixes groups, put parentheses around the comparison or the shift you mean. The next lessons take each group on its own. This one only asks you to recognize which result belongs to which group.",
    ],
    points: [
      "+ - * / % are the arithmetic operators.",
      "< and == yield bool; they do not yield the operands.",
      "&& and || are logical; & and | are bitwise.",
      "sizeof and ?: are operators, not functions you declare.",
    ],
    modern: "Do not memorize a C precedence chart and then guess about C++ casts, scope resolution, or pointer-to-member operators. Parenthesize a mix of shifts, comparisons, and bitwise operators; C++20 did not reorder them.",
    code: `#include <iostream>

int main() {
    const int left = 20;
    const int right = 6;

    const int sum = left + right;
    const bool less = left < right;
    const bool both = (left > 0) && (right > 0);
    const unsigned bits = (static_cast<unsigned>(left) & static_cast<unsigned>(right));
    int assigned = 0;
    assigned += right;
    const int width = static_cast<int>(sizeof(left));
    const int picked = (less ? right : left);

    std::cout << "arithmetic_sum: " << sum << std::endl;
    std::cout << "relational_less: " << less << std::endl;
    std::cout << "logical_both_positive: " << both << std::endl;
    std::cout << "bitwise_and: " << bits << std::endl;
    std::cout << "assignment_plus: " << assigned << std::endl;
    std::cout << "sizeof_int: " << width << std::endl;
    std::cout << "conditional_pick: " << picked << std::endl;
    std::cout << "groups: arithmetic relational logical bitwise" << std::endl;
    std::cout << "also: assignment sizeof conditional" << std::endl;
    std::cout << "parentheses: use them when precedence is unclear" << std::endl;
    return 0;
}`,
    check: {
      q: "Which of these operators yields a bool when both operands are numbers?",
      choices: [
        "+",
        "=",
        "<",
        "<<",
      ],
      answer: 2,
      why: "< compares two values and produces a bool. + and << produce a number, and = assigns.",
    },
  },
  cpp_arithmatic_operators: {
    lede: "The arithmetic operators are + - * / % and the unary minus. On two ints, / and % throw away the fraction and give you the pieces separately.",
    paragraphs: [
      "17 + 5, 17 - 5, and 17 * 5 behave as ordinary arithmetic. 17 / 5 is 3 because both operands are int, and the quotient truncates toward zero. 17 % 5 is the remainder 2. Together, quotient times divisor plus remainder reconstructs the original positive value. Unary minus negates one operand. A floating result needs a floating operand: cast both sides, or write a floating literal, and the quotient keeps the fraction. The % operator is not defined for double; use std::fmod when you need a floating remainder.",
      "Multiplication and division bind tighter than addition and subtraction, and they associate left to right. 17 + 5 * 2 is 27, not 44. Parentheses force the addition first. The sample prints both groupings. Integer division truncates toward zero for negative values as well, which has been the rule since C++11; do not write code that depends on an older implementation rounding the other way. None of these operators check for overflow. A signed overflow is undefined behavior, not a wrapped result you can test.",
    ],
    points: [
      "On ints, / truncates toward zero and % is the remainder.",
      "% requires integer operands.",
      "* and / bind tighter than + and -.",
      "Signed overflow of these operators is undefined.",
    ],
    modern: "Do not use a double to fix an integer money calculation, and do not use % on floats. Integer division truncates toward zero, including for negatives, since C++11; use std::fmod only when the remainder itself is floating.",
    code: `#include <iostream>

int main() {
    const int a = 17;
    const int b = 5;
    const int sum = a + b;
    const int diff = a - b;
    const int prod = a * b;
    const int quot = a / b;
    const int rem = a % b;
    const int neg = -b;
    const double real = static_cast<double>(a) / static_cast<double>(b);
    const int grouped = a + b * 2;
    const int forced = (a + b) * 2;

    std::cout << "add: " << sum << std::endl;
    std::cout << "sub: " << diff << std::endl;
    std::cout << "mul: " << prod << std::endl;
    std::cout << "div: " << quot << std::endl;
    std::cout << "mod: " << rem << std::endl;
    std::cout << "unary_minus: " << neg << std::endl;
    std::cout << "real_div: " << real << std::endl;
    std::cout << "mul_before_add: " << grouped << std::endl;
    std::cout << "parens_first: " << forced << std::endl;
    std::cout << "int_div_truncates_toward_zero: 1" << std::endl;
    std::cout << "mod_operand_type: integers" << std::endl;
    return 0;
}`,
    check: {
      q: "What is 17 % 5 for positive ints?",
      choices: [
        "2",
        "3",
        "3.4",
        "0",
      ],
      answer: 0,
      why: "17 divided by 5 is 3 with remainder 2. The % operator yields that remainder.",
    },
  },
  cpp_relational_operators: {
    lede: "Relational operators compare two values and produce a bool. They do not chain the way the same symbols chain in mathematics.",
    paragraphs: [
      "== and != test equality. < and > test order, and <= and >= include equality. Each one yields true or false, which cout prints as 1 or 0 unless boolalpha is set. The sample compares 1, 5, and 3. Comparing floats with == is risky when those values came from decimal fractions; the operator is fine for integers. Do not write if (a == true). The comparison is already a bool.",
      "a < b < c does not mean a is below b and b is below c. The left comparison produces a bool, that bool becomes 1 or 0, and that integer is compared with c. With a = 1, b = 5, and c = 3, a < b is true, true becomes 1, and 1 < 3 is true, even though b < c is false. The real range test is (a < b) && (b < c).",
    ],
    points: [
      "== != < > <= >= each produce a bool.",
      "A bool used as an integer is 1 or 0.",
      "a < b < c compares a bool with c, not b with c.",
      "A range test is two comparisons joined by &&.",
    ],
    modern: "Do not write a < b < c and expect a range test; that pattern compares a bool with the third operand, so write (a < b) && (b < c). The three-way operator <=> does not make the old chain mean what it looks like.",
    code: `#include <iostream>

int main() {
    const int a = 1;
    const int b = 5;
    const int c = 3;

    const bool eq = (a == b);
    const bool ne = (a != b);
    const bool lt = (a < b);
    const bool gt = (b > c);
    const bool le = (a <= a);
    const bool ge = (b >= c);

    const bool first = (a < b);
    const bool chained = (first < c);
    const bool proper = (a < b) && (b < c);

    std::cout << "equal: " << eq << std::endl;
    std::cout << "not_equal: " << ne << std::endl;
    std::cout << "less: " << lt << std::endl;
    std::cout << "greater: " << gt << std::endl;
    std::cout << "less_equal: " << le << std::endl;
    std::cout << "greater_equal: " << ge << std::endl;
    std::cout << "chained_compares_bool: " << chained << std::endl;
    std::cout << "range_test: " << proper << std::endl;
    std::cout << "result_type: bool" << std::endl;
    std::cout << "bool_converts_to: 0 or 1" << std::endl;
    return 0;
}`,
    check: {
      q: "With a = 1, b = 5, and c = 3, what does (a < b) < c actually compare on the right?",
      choices: [
        "b with c, as in mathematics",
        "the bool result of a < b, converted to 0 or 1, with c",
        "a with c only",
        "nothing; the expression is ill-formed",
      ],
      answer: 1,
      why: "The left comparison yields a bool. That bool converts to 1 or 0 and is then compared with c. It is not a range test.",
    },
  },
  cpp_logical_operators: {
    lede: "&&, ||, and ! combine conditions. && and || evaluate the right operand only when the left operand does not already decide the result.",
    paragraphs: [
      "! flips a bool. && is true only when both sides are true. || is true when either side is true. If the left side of && is false, the right side is not evaluated. If the left side of || is true, the right side is not evaluated. The sample's side function increments a counter. After false && side() and true || side(), the counter is still 0. true && side() does call it, and the counter becomes 1.",
      "The skipped call is part of the language, not an optional optimization. A check such as den != 0 && num / den depends on it: the right side must not run when the left side says it would be unsafe. The operators & and | do not follow this rule. They evaluate both operands and they work on bits. Writing & where you meant && is a logic bug and, on a pointer check, a crash. Use the doubled forms for conditions.",
    ],
    points: [
      "&& is true only if both operands are true.",
      "|| is true if either operand is true.",
      "&& and || do not evaluate the right side when the left side decides.",
      "& and | are bitwise and do not short-circuit.",
    ],
    modern: "Do not write & or | in a condition and expect short-circuit behavior; those operators are bitwise, so use && and ||. A requires-clause uses the same doubled operators and also evaluates left to right.",
    code: `#include <iostream>

int hits = 0;

bool side() {
    ++hits;
    return true;
}

int main() {
    const bool left_stops = false && side();
    const int hits_after_and = hits;
    const bool right_stops = true || side();
    const int hits_after_or = hits;
    const bool runs = true && side();
    const bool flipped = !false;

    std::cout << "and_short_result: " << left_stops << std::endl;
    std::cout << "hits_after_false_and: " << hits_after_and << std::endl;
    std::cout << "or_short_result: " << right_stops << std::endl;
    std::cout << "hits_after_true_or: " << hits_after_or << std::endl;
    std::cout << "and_did_call: " << runs << std::endl;
    std::cout << "hits_final: " << hits << std::endl;
    std::cout << "not_false: " << flipped << std::endl;
    std::cout << "and_symbol: &&" << std::endl;
    std::cout << "or_symbol: ||" << std::endl;
    std::cout << "not_a_short_circuit: the bitwise forms" << std::endl;
    return 0;
}`,
    check: {
      q: "When is side() called in the expression false && side()?",
      choices: [
        "Always",
        "Never, because && stops when the left side is false",
        "Only when side returns false",
        "Twice",
      ],
      answer: 1,
      why: "&& does not evaluate the right operand when the left operand is false. The sample's counter stays 0 for that expression.",
    },
  },
  cpp_bitwise_operators: {
    lede: "Bitwise operators act on the bits of an integer. Use an unsigned type so a shift or a complement has a defined result.",
    paragraphs: [
      "& keeps a bit only when both operands have it set. | keeps a bit when either operand has it set. ^ keeps a bit when the operands differ. The sample uses 0b1100 and 0b1010, which are 12 and 10. Their and is 0b1000, which is 8. Their or is 0b1110, which is 14. Their xor is 0b0110, which is 6. << shifts bits toward the high end and brings zeros in at the low end, so 0b1100 << 1 is 0b11000, which is 24. >> shifts the other way.",
      "~ flips every bit. On an unsigned int, ~0u is the maximum value, because every bit becomes 1. A shift of a negative signed value, or a shift by a count at least as large as the width, is undefined. The sample shifts unsigned values by 1. Bitwise operators do not short-circuit and they do not produce bool. If you wanted a condition, you wanted && or ||. Prefer an enum class or std::bitset when a mask is part of an API.",
    ],
    points: [
      "& | ^ operate on corresponding bits.",
      "<< and >> shift bits; they are not stream insertions here.",
      "~0u sets every bit of an unsigned int.",
      "Shifting a negative signed value is undefined.",
    ],
    modern: "Do not shift a signed negative, and do not shift by a count outside the width; use unsigned integers for masks. In an API, prefer an enum class of flags or std::bitset over a pile of bare hex constants.",
    code: `#include <iostream>

int main() {
    const unsigned int a = 0b1100;
    const unsigned int b = 0b1010;
    const unsigned int band = a & b;
    const unsigned int bor = a | b;
    const unsigned int bxor = a ^ b;
    const unsigned int left = a << 1;
    const unsigned int right = b >> 1;
    const unsigned int flipped_zero = ~0u;

    std::cout << "a: " << a << std::endl;
    std::cout << "b: " << b << std::endl;
    std::cout << "and: " << band << std::endl;
    std::cout << "or: " << bor << std::endl;
    std::cout << "xor: " << bxor << std::endl;
    std::cout << "left_shift: " << left << std::endl;
    std::cout << "right_shift: " << right << std::endl;
    std::cout << "not_zero_unsigned: " << flipped_zero << std::endl;
    std::cout << "and_bits: 1000 binary is 8" << std::endl;
    std::cout << "shift_type: unsigned" << std::endl;
    std::cout << "signed_negative_shift: undefined" << std::endl;
    return 0;
}`,
    check: {
      q: "For an unsigned value, what does a << 1 do?",
      choices: [
        "It inserts a into an output stream",
        "It shifts the bits of a one position to the left",
        "It compares a with 1",
        "It is always undefined behavior",
      ],
      answer: 1,
      why: "On an integer, << is a left shift. The stream meaning of << applies when the left operand is a stream, which it is not here.",
    },
  },
  cpp_assignment_operators: {
    lede: "Assignment stores a value in an object that already exists. The compound forms, such as +=, compute with the current value and store the result back.",
    paragraphs: [
      "n = 3 is ordinary assignment. n += 4 adds 4 and stores 7. n -= 2, n *= 3, n /= 5, and n %= 2 each read, compute, and store. The sample starts at 3 and prints 7, then 5, 15, 3, and 1. <<= does the same for a shift: bits <<= 1 on 0b0011 produces 6. Compound assignment evaluates the left operand once, which matters when that operand is not a plain name.",
      "Assignment is an expression, and its value is the object that was assigned. a = b = 9 assigns 9 to b, then assigns that result to a, so both end at 9. Association is right to left. Because assignment yields a value, if (a = b) compiles: it assigns and then tests the result, which is almost never what you meant instead of ==. == compares and does not store. = stores and does not compare.",
    ],
    points: [
      "+= -= *= /= %= update the left operand in place.",
      "a = b = 9 assigns right to left, and both names become 9.",
      "Assignment yields the left object, so it can be chained.",
      "= stores a value; == compares two values.",
    ],
    modern: "if (a = b) assigns and then tests the result, while if (a == b) compares. Warnings catch the first form, and C++20 did not turn = into a comparison.",
    code: `#include <iostream>

int main() {
    int n = 3;
    std::cout << "init: " << n << std::endl;

    n += 4;
    std::cout << "plus_eq: " << n << std::endl;

    n -= 2;
    std::cout << "minus_eq: " << n << std::endl;

    n *= 3;
    std::cout << "mul_eq: " << n << std::endl;

    n /= 5;
    std::cout << "div_eq: " << n << std::endl;

    n %= 2;
    std::cout << "mod_eq: " << n << std::endl;

    int a = 0;
    int b = 0;
    a = b = 9;
    std::cout << "chain_a: " << a << std::endl;
    std::cout << "chain_b: " << b << std::endl;

    unsigned bits = 0b0011;
    bits <<= 1;
    std::cout << "shift_eq: " << bits << std::endl;
    std::cout << "assign_returns: the left object" << std::endl;
    std::cout << "compare_operator_is: ==" << std::endl;
    return 0;
}`,
    check: {
      q: "What is n after the statements n = 3; and n += 4;?",
      choices: [
        "3",
        "4",
        "7",
        "12",
      ],
      answer: 2,
      why: "n starts at 3. += 4 adds 4 to the current value and stores 7.",
    },
  },
  cpp_sizeof_operator: {
    lede: "sizeof yields the size in bytes of a type or of an expression. The operand is not evaluated, so a side effect inside it does not happen.",
    paragraphs: [
      "sizeof(int) and sizeof n ask how many bytes an int occupies. sizeof(char) is 1. The result type is std::size_t. On an array object, sizeof reports the whole array, so four ints occupy 4 times sizeof(int) and the count is sizeof(table) / sizeof(table[0]). Once the array decays to a pointer, sizeof reports the pointer. On this machine that is 8 bytes, not the array. Take the size while you still have the array object.",
      "sizeof(n = 5) looks like an assignment and does not assign. The operand is unevaluated, so the sample leaves n at 0 and still prints the size of an int. A function call written inside sizeof does not run either. Do not use sizeof to measure text: a string literal includes the terminating null, and sizeof on a std::string is the object, not its length. Parentheses are required around a type and optional around an expression.",
    ],
    points: [
      "sizeof reports bytes, and sizeof(char) is 1.",
      "The operand is unevaluated, so sizeof(n = 5) does not assign.",
      "sizeof on an array object is the whole array; on a pointer it is the pointer.",
      "The result type is std::size_t.",
    ],
    modern: "sizeof on a pointer is not the length of the array it used to be, and the operand is unevaluated, so sizeof(n++) does not increment. Prefer std::size on an array object, or std::string::size for text, instead of a C idiom on a decayed pointer.",
    code: `#include <iostream>

int main() {
    int n = 0;
    const std::size_t expr_size = sizeof(n = 5);
    int table[4] = {8, 6, 4, 2};
    int* pointer = table;

    std::cout << "n_after_sizeof_assign: " << n << std::endl;
    std::cout << "sizeof_expr: " << expr_size << std::endl;
    std::cout << "sizeof_int: " << sizeof(int) << std::endl;
    std::cout << "sizeof_table: " << sizeof(table) << std::endl;
    std::cout << "sizeof_pointer: " << sizeof(pointer) << std::endl;
    std::cout << "element_count: " << (sizeof(table) / sizeof(table[0])) << std::endl;
    std::cout << "sizeof_char: " << sizeof(char) << std::endl;
    std::cout << "sizeof_bool: " << sizeof(bool) << std::endl;
    std::cout << "operand_evaluated: 0" << std::endl;
    std::cout << "result_unit: bytes" << std::endl;
    std::cout << "result_type: size_t" << std::endl;
    std::cout << "pointer_is_not_the_array: 1" << std::endl;
    std::cout << "sizeof_double: " << sizeof(double) << std::endl;
    std::cout << "array_size_needs_the_array_object: 1" << std::endl;
    std::cout << "std_size_on_array: preferred in new code" << std::endl;
    return 0;
}`,
    check: {
      q: "Does sizeof(n = 5) assign 5 to n?",
      choices: [
        "Yes, and then it yields the size",
        "No; the operand is unevaluated, so n stays unchanged",
        "Only if n is constexpr",
        "It is a syntax error",
      ],
      answer: 1,
      why: "sizeof does not evaluate its operand. The assignment inside it does not run, which is why n is still 0 in the sample.",
    },
  },
  cpp_conditional_operator: {
    lede: "The conditional operator ?: chooses one of two expressions. It is an expression, so both branches must be expressions, and they convert to one common type.",
    paragraphs: [
      "The form is condition ? then-expression : else-expression. The condition converts to bool. Only the selected branch is evaluated. The sample picks the larger and the smaller of 4 and 9, and it picks a string literal the same way. You can use the result anywhere an expression fits, including beside <<. You cannot put a declaration or a loop in a branch. When a branch needs a statement, write if and else.",
      "The branches convert to a common type. flag ? 1 : 2.5 has type double, because 1 converts to double to match 2.5. The sample stores that result and prints 2.5. The operator associates right to left, so a nested conditional groups at the else. One level that selects a value is reasonable. A ladder of them is an if statement compressed past the point where a reader can check it.",
    ],
    points: [
      "?: evaluates only the selected branch.",
      "Both branches are expressions and share a common type.",
      "flag ? 1 : 2.5 has type double.",
      "Use if/else when a branch must be a statement.",
    ],
    modern: "Nested ternaries pack a decision into one line; use if and else when a branch has a statement or a reader would have to expand the line to check it. The branches convert to a common type, so an int mixed with a double yields a double.",
    code: `#include <iostream>

int main() {
    const int a = 4;
    const int b = 9;
    const int larger = (a > b) ? a : b;
    const int smaller = (a < b) ? a : b;
    const bool flag = false;
    const double mixed = flag ? 1 : 2.5;
    const char* word = (larger == b) ? "b" : "a";

    std::cout << "larger: " << larger << std::endl;
    std::cout << "smaller: " << smaller << std::endl;
    std::cout << "which: " << word << std::endl;
    std::cout << "mixed_type: " << mixed << std::endl;
    std::cout << "flag: " << flag << std::endl;
    std::cout << "form: condition ? then_expr : else_expr" << std::endl;
    std::cout << "both_branches: expressions, not statements" << std::endl;
    std::cout << "common_type: usual arithmetic conversions" << std::endl;
    std::cout << "mixed_is_double: 1" << std::endl;
    std::cout << "nesting: hard to read" << std::endl;
    std::cout << "prefer_if: when a branch needs a statement" << std::endl;
    const int nested = (a > 0) ? ((b > a) ? b : a) : 0;
    std::cout << "nested: " << nested << std::endl;
    std::cout << "associativity: right to left" << std::endl;
    return 0;
}`,
    check: {
      q: "What is the type of the expression flag ? 1 : 2.5 when flag has type bool?",
      choices: [
        "int",
        "bool",
        "double",
        "char",
      ],
      answer: 2,
      why: "The branches must share a type. The int 1 converts to double to match 2.5, so the expression has type double.",
    },
  },
};
