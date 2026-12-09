import type { LessonBody } from "./types";

export const part8: Record<string, LessonBody> = {
  iv_write_it: {
    lede: `A backend interview wants the mechanism, then the library. Naming a header is not the answer. Writing the loop, then saying which standard facility does the same job, is.`,
    paragraphs: [
      `If the prompt is "reverse this chain," the grader is checking whether you can rewire pointers without losing the rest of the list. std::forward_list and std::list both have a member reverse(). std::reverse, the algorithm, needs bidirectional iterators, so it accepts std::list and rejects std::forward_list. Those facts are worth one sentence after the code works. They are not a substitute for the code.`,
      `The same split shows up on every classic prompt: merge, cycle detection, shortest path. Boost.Graph and the standard library already ship many of them. In production you call the maintained version. In the interview you implement the one they asked for, state its complexity, name the edge cases, and only then mention the library you would call on the job.`,
    ],
    points: [
      `Implement the operation they named. Do not open with a library call.`,
      `Give time and extra memory in the same breath as the code.`,
      `Name the real facility afterward, including what it cannot accept.`,
      `std::reverse needs bidirectional iterators. forward_list fails that test and still has a member reverse().`,
    ],
    modern: `On a real service, call the standard or a reviewed library. In the interview, write the algorithm, then say which facility you would call once the code ships.`,
    code: `#include <forward_list>
#include <iostream>

struct Node {
    int value;
    Node* next;
};

Node* reverse_list(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr != nullptr) {
        Node* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

int main() {
    Node raw[]{{1, nullptr}, {2, nullptr}, {3, nullptr}};
    raw[0].next = &raw[1];
    raw[1].next = &raw[2];

    std::forward_list<int> standard{1, 2, 3};
    standard.reverse();

    Node* head = reverse_list(&raw[0]);
    std::cout << "hand:";
    for (Node* node = head; node != nullptr; node = node->next) {
        std::cout << " " << node->value;
    }
    std::cout << std::endl;
    std::cout << "member:";
    for (int value : standard) {
        std::cout << " " << value;
    }
    std::cout << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does std::reverse refuse a std::forward_list?`,
      choices: [
        `The algorithm needs bidirectional iterators, and forward_list does not provide them`,
        `forward_list has no reverse() member either`,
        `The standard library has no reverse operation of any kind`,
        `Singly linked nodes cannot be rewired`,
      ],
      answer: 0,
      why: `std::reverse walks backward. forward_list only moves forward, so the algorithm does not apply. The container still offers a member reverse() that rewires next pointers in one pass.`,
    },
  },

  iv_reverse_singly: {
    lede: `Reversing a singly linked list is three pointers and a loop. You cannot walk backward, so each node must store the address of the node you just left.`,
    paragraphs: [
      `Keep prev, curr, and next. prev starts null. curr starts at the head. Before you overwrite curr->next, copy it into next. Point curr->next at prev, then slide prev and curr forward. When curr becomes null, prev is the new head. An empty list and a one-node list both fall out of the same loop: the empty list never enters, and a single node points its next at null.`,
      `Do not recurse this in an interview unless they ask. The recursive form is the same rewiring, plus a stack frame per node, and a long list can blow the stack. The iterative form is O(n) time and O(1) extra memory. Losing the next pointer before you save it is the bug. The list then ends after the current node and the rest is leaked.`,
    ],
    points: [
      `Save next before you overwrite curr->next.`,
      `prev becomes the new head.`,
      `Empty and single-node lists need no special branch.`,
      `Iterative reverse is O(n) time and O(1) extra memory.`,
    ],
    modern: `Prefer std::forward_list::reverse() in production. If you own a raw chain, the three-pointer walk is the whole algorithm. Do not allocate a second list just to reverse pointers.`,
    code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

Node* reverse_list(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr != nullptr) {
        Node* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

void print_list(const char* label, Node* head) {
    std::cout << label;
    for (Node* node = head; node != nullptr; node = node->next) {
        std::cout << " " << node->value;
    }
    std::cout << std::endl;
}

int main() {
    Node chain[]{{10, nullptr}, {20, nullptr}, {30, nullptr}, {40, nullptr}};
    chain[0].next = &chain[1];
    chain[1].next = &chain[2];
    chain[2].next = &chain[3];

    Node* reversed = reverse_list(&chain[0]);
    print_list("reversed:", reversed);

    Node only{7, nullptr};
    print_list("single:", reverse_list(&only));
    print_list("empty:", reverse_list(nullptr));
    return 0;
}
`,
    check: {
      q: `What goes wrong if you set curr->next = prev before saving curr->next?`,
      choices: [
        `The node is reversed twice`,
        `The rest of the list is no longer reachable`,
        `prev becomes a copy of the whole list`,
        `The loop still finishes because next is recomputed`,
      ],
      answer: 1,
      why: `The only link to the remainder is curr->next. Overwrite it first and that tail is gone.`,
    },
  },

  iv_list_shapes: {
    lede: `std::list is doubly linked and keeps both ends. std::forward_list is singly linked and keeps a head. Both can reverse. Only the doubly linked one can walk backward.`,
    paragraphs: [
      `A doubly linked node stores next and prev. Reversing it is still a linear walk, but each step swaps those two pointers, and the container then swaps its head and tail. That is why std::list::reverse() is trivial bookkeeping on top of a doubly linked chain. A singly linked node has no prev, so the reverse walk has to invent the backward link as it goes. You also cannot splice from the tail in O(1) unless you stored the tail, and finding the node before a given node is a scan from the head.`,
      `Interviews use the singly linked form because the missing back-pointer is the whole question. Production code rarely keeps a hand-rolled singly linked list. std::forward_list exists for the tight case: one pointer of overhead per node and no unused prev. std::list pays for two pointers and a sentinel so insert and erase at a known iterator are O(1) and do not invalidate other iterators. Pick the cheaper shape only when you have measured the pointer traffic.`,
    ],
    points: [
      `Doubly linked reverse swaps next and prev, then swaps head and tail.`,
      `Singly linked reverse must build the backward links on the way.`,
      `A tail pointer does not give you the predecessor. You still scan.`,
      `forward_list saves a pointer per node and gives up backward walks.`,
    ],
    modern: `Use std::vector unless you insert and erase in the middle of a huge sequence while holding iterators. Use std::list or std::forward_list for that iterator stability, not because an interview used raw nodes.`,
    code: `#include <forward_list>
#include <iostream>
#include <list>

int main() {
    std::list<int> both{1, 2, 3, 4};
    std::forward_list<int> single{1, 2, 3, 4};
    both.reverse();
    single.reverse();

    std::cout << "doubly:";
    for (int value : both) {
        std::cout << " " << value;
    }
    std::cout << std::endl;

    auto tail = both.end();
    --tail;
    std::cout << "back: " << *tail << std::endl;

    std::cout << "singly:";
    for (int value : single) {
        std::cout << " " << value;
    }
    std::cout << std::endl;
    return 0;
}
`,
    check: {
      q: `What can std::list do that std::forward_list cannot?`,
      choices: [
        `Store integers`,
        `Reverse its nodes at all`,
        `Move an iterator backward`,
        `Drop the prev pointer to save memory`,
      ],
      answer: 2,
      why: `list iterators are bidirectional. forward_list iterators only move forward. Both containers can still reverse the sequence with a member function.`,
    },
  },

  iv_merge_sorted: {
    lede: `Two sorted singly linked lists merge with one dummy head and a tail pointer. Each step takes the smaller front node. No second buffer is required.`,
    paragraphs: [
      `The result is built by relinking the existing nodes. A dummy node gives the tail something to hang from before the first real node is chosen, so the loop does not special-case an empty result. Compare a->value and b->value, append the smaller one, and advance that list. When one list runs out, the other is already sorted, so it becomes the final tail in one assignment.`,
      `The walk is O(n + m) time and O(1) extra memory if you relink. Allocating a fresh node per element is also correct and easier to leak. Say which one you wrote. Stable merge keeps the left node when the values are equal, which matters when the nodes carry identity beyond the key. A recursive merge is the same choice written with the call stack as the tail. Prefer the loop.`,
    ],
    points: [
      `Relink nodes. Do not copy them unless the prompt says to.`,
      `A dummy head removes the empty-result branch.`,
      `Append the leftover list in one pointer assignment.`,
      `Equal keys should take the left node if you need a stable merge.`,
    ],
    modern: `std::list::merge and std::forward_list::merge already do this and leave the donor empty. For a raw interview chain, write the dummy-head loop and state that it is stable when ties go left.`,
    code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

Node* merge_sorted(Node* left, Node* right) {
    Node dummy{0, nullptr};
    Node* tail = &dummy;
    while (left != nullptr && right != nullptr) {
        if (left->value <= right->value) {
            tail->next = left;
            left = left->next;
        } else {
            tail->next = right;
            right = right->next;
        }
        tail = tail->next;
    }
    tail->next = left != nullptr ? left : right;
    return dummy.next;
}

int main() {
    Node a[]{{1, nullptr}, {4, nullptr}, {4, nullptr}};
    Node b[]{{2, nullptr}, {3, nullptr}, {8, nullptr}};
    a[0].next = &a[1];
    a[1].next = &a[2];
    b[0].next = &b[1];
    b[1].next = &b[2];

    Node* head = merge_sorted(&a[0], &b[0]);
    std::cout << "merged:";
    for (Node* node = head; node != nullptr; node = node->next) {
        std::cout << " " << node->value;
    }
    std::cout << std::endl;
    return 0;
}
`,
    check: {
      q: `Why does the merge use a dummy node?`,
      choices: [
        `So the first real node can be appended without a null check on the result`,
        `So the algorithm can sort unsorted input`,
        `Because a singly linked list cannot store integers`,
        `So both input lists are copied into new memory`,
      ],
      answer: 0,
      why: `The dummy is a fixed place to attach the first chosen node. The returned list starts at dummy.next.`,
    },
  },

  iv_cycle: {
    lede: `Floyd's cycle check runs two pointers on one list. The fast one moves two steps, the slow one moves one. If there is a loop, the fast pointer lands on the slow pointer.`,
    paragraphs: [
      `A list with a cycle has no null terminator, so a normal walk never ends. The two-pointer test does not need a hash set of seen addresses and does not mutate the list. Move slow by one and fast by two. If fast hits null, the list is finite. If slow and fast become the same node, a cycle exists. They meet because, once both are inside the loop, the fast pointer closes the gap by one node each step.`,
      `Finding the node where the cycle begins is a second pass. After they meet, put one pointer back at the head and advance both one step at a time. They meet again at the entrance. Interviews often stop at detection. Say which one you delivered. Also guard the fast step: fast->next must exist before you read fast->next->next, or a short acyclic list crashes.`,
    ],
    points: [
      `fast moves two, slow moves one.`,
      `A null on the fast path means there is no cycle.`,
      `Meeting means a cycle. It is not, by itself, the entrance.`,
      `The test uses O(1) extra memory. A set of pointers uses O(n).`,
    ],
    modern: `Do not mark nodes with a visited flag unless you own the node type and can spare the bit. The two-pointer test works on a read-only chain.`,
    code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

bool has_cycle(Node* head) {
    Node* slow = head;
    Node* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            return true;
        }
    }
    return false;
}

int main() {
    Node open[]{{1, nullptr}, {2, nullptr}, {3, nullptr}};
    open[0].next = &open[1];
    open[1].next = &open[2];

    Node loop[]{{4, nullptr}, {5, nullptr}, {6, nullptr}};
    loop[0].next = &loop[1];
    loop[1].next = &loop[2];
    loop[2].next = &loop[1];

    std::cout << "open: " << (has_cycle(&open[0]) ? "cycle" : "none") << std::endl;
    std::cout << "loop: " << (has_cycle(&loop[0]) ? "cycle" : "none") << std::endl;
    std::cout << "empty: " << (has_cycle(nullptr) ? "cycle" : "none") << std::endl;
    return 0;
}
`,
    check: {
      q: `What does it mean when the slow and fast pointers land on the same node?`,
      choices: [
        `The list is empty`,
        `The list contains a cycle`,
        `That node is always the head`,
        `The fast pointer fell off the end`,
      ],
      answer: 1,
      why: `Inside a loop the faster pointer gains one step each iteration, so it eventually lands on the slower one. An acyclic list ends at null first.`,
    },
  },

  iv_dedupe: {
    lede: `Duplicates on a sorted chain collapse in one forward pass. If the next value matches, skip that node. If it does not, advance.`,
    paragraphs: [
      `Sorting is the assumption that makes this O(n) and O(1). Equal values sit next to each other, so you never need to remember every value you have seen. When curr->value equals curr->next->value, point curr->next past the duplicate. Do not advance curr in that branch: the new neighbor might be another copy. Advance only when the neighbor differs.`,
      `An unsorted list does not have this locality. Then you either sort first or keep a set of seen values, which is O(n) extra memory. Say that trade if they hand you unsorted input. Also decide whether the duplicate nodes are leaked. In an interview chain that lives on the stack or in a pool, unlinking is enough. If the nodes were new, you delete the skipped node before you drop the pointer.`,
    ],
    points: [
      `The list must already be sorted, or the one-pass unlink is wrong.`,
      `Skip the next node while values match. Do not advance yet.`,
      `Advance only when the neighbor is different.`,
      `Unsorted input needs a set or a sort, and you should say so.`,
    ],
    modern: `std::unique erases adjacent duplicates from a bidirectional range and returns the new logical end. It also requires a sorted range for "unique in the whole container" to mean unique overall. std::ranges::unique is the same idea.`,
    code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

Node* unique_sorted(Node* head) {
    Node* curr = head;
    while (curr != nullptr && curr->next != nullptr) {
        if (curr->value == curr->next->value) {
            curr->next = curr->next->next;
        } else {
            curr = curr->next;
        }
    }
    return head;
}

int main() {
    Node nodes[]{{1, nullptr}, {2, nullptr}, {2, nullptr}, {2, nullptr}, {5, nullptr}};
    nodes[0].next = &nodes[1];
    nodes[1].next = &nodes[2];
    nodes[2].next = &nodes[3];
    nodes[3].next = &nodes[4];

    Node* head = unique_sorted(&nodes[0]);
    std::cout << "unique:";
    for (Node* node = head; node != nullptr; node = node->next) {
        std::cout << " " << node->value;
    }
    std::cout << std::endl;
    return 0;
}
`,
    check: {
      q: `Why must the list be sorted for this one-pass unlink?`,
      choices: [
        `Equal values are adjacent, so the next pointer is the only place a duplicate can hide`,
        `Sorting creates the prev pointer a singly linked list is missing`,
        `An unsorted list cannot contain duplicates`,
        `The loop deletes every node after the first`,
      ],
      answer: 0,
      why: `The walk only compares neighbors. A later copy of an earlier value would survive if the equals were not grouped.`,
    },
  },

  iv_dijkstra: {
    lede: `Dijkstra finds the cheapest path on a graph with non-negative weights. A priority queue always expands the unsettled node with the smallest distance so far.`,
    paragraphs: [
      `Give every node a distance, infinite except the source, which is 0. Push the source. Pop the closest unsettled node. For each neighbor, if going through the current node is cheaper than the neighbor's recorded distance, update it and push the new distance. The first time you pop the target, that distance is final, but only because a later path cannot be cheaper when every weight is non-negative. A negative edge breaks that proof. Use Bellman-Ford, or reject the graph, if a weight can be negative.`,
      `The standard priority queue has no decrease-key. Push a new pair and ignore a pop whose distance does not match the recorded best. That duplicate-push version is what you should write unless they ask for a heap you built. The usual binary heap is O((V + E) log V). Name the source, the target, and what you do with a disconnected target: leave the distance infinite and say there is no path.`,
    ],
    points: [
      `Non-negative weights are required.`,
      `Expand the smallest tentative distance next.`,
      `A stale heap entry is ignored when its distance is no longer best.`,
      `A missing path stays infinite. Do not invent a zero.`,
    ],
    modern: `For a uniform grid of steps, breadth-first search is Dijkstra with every weight equal to 1, and a deque is enough. Reach for the heap when edge weights differ.`,
    code: `#include <iostream>
#include <limits>
#include <queue>
#include <utility>
#include <vector>

int main() {
    std::vector<std::vector<std::pair<int, int>>> graph(4);
    auto link = [&](int from, int to, int weight) {
        graph[from].push_back({to, weight});
        graph[to].push_back({from, weight});
    };
    link(0, 1, 1);
    link(1, 2, 1);
    link(0, 3, 4);
    link(1, 3, 1);
    link(3, 2, 1);

    constexpr int inf = std::numeric_limits<int>::max();
    std::vector<int> dist(graph.size(), inf);
    dist[0] = 0;
    std::priority_queue<std::pair<int, int>, std::vector<std::pair<int, int>>, std::greater<>> open;
    open.push({0, 0});

    while (!open.empty()) {
        const auto [distance, node] = open.top();
        open.pop();
        if (distance != dist[node]) {
            continue;
        }
        for (const auto& [next, weight] : graph[node]) {
            const int candidate = distance + weight;
            if (candidate < dist[next]) {
                dist[next] = candidate;
                open.push({candidate, next});
            }
        }
    }

    std::cout << "cost 0 to 2: " << dist[2] << std::endl;
    std::cout << "cost 0 to 3: " << dist[3] << std::endl;
    return 0;
}
`,
    check: {
      q: `Which edge weight makes Dijkstra's "first pop is final" rule false?`,
      choices: [
        `A weight of zero`,
        `A very large positive weight`,
        `A negative weight`,
        `Two edges with the same positive weight`,
      ],
      answer: 2,
      why: `A negative edge can improve a node after you have already expanded it. The algorithm assumes that cannot happen.`,
    },
  },

  iv_astar: {
    lede: `A* is Dijkstra plus a guess. f = g + h, where g is the cost so far and h estimates the remaining cost. If h never overestimates, the first time you pop the goal the path is optimal.`,
    paragraphs: [
      `g is the same number Dijkstra stores. h is a heuristic. On a grid that moves only up, down, left, and right, Manhattan distance is admissible: it assumes no walls, so the real remaining cost is at least that large. Euclidean distance is the matching guess when diagonal or any-direction movement is allowed. An overestimate can make A* pop the goal too early and return a path that is not cheapest. An underestimate only costs extra expansions. h = 0 is admissible and turns A* back into Dijkstra.`,
      `The open set is a priority queue ordered by f. Keep a best g per cell and skip a pop that is worse than the g you have already recorded. Closed-set bugs usually come from closing a cell the first time you see it rather than the first time you expand the best g. Say the heuristic out loud before you code it. In a game, a navigation library will ship this. The interview still wants g, h, f, and the admissibility rule.`,
    ],
    points: [
      `f = g + h. The queue orders on f.`,
      `An admissible heuristic never overestimates the remaining cost.`,
      `Manhattan distance fits a four-direction grid.`,
      `h = 0 is Dijkstra. A bad overestimate can return a suboptimal path.`,
    ],
    modern: `Ship a tested pathfinder. In the interview, write A* on a grid, name the heuristic, and say what happens if it overestimates. Do not answer with only the name of a library.`,
    code: `#include <iostream>
#include <queue>
#include <vector>

struct Open {
    int f;
    int g;
    int x;
    int y;
    bool operator>(const Open& other) const { return f > other.f; }
};

int manhattan(int x, int y, int gx, int gy) {
    const int dx = x > gx ? x - gx : gx - x;
    const int dy = y > gy ? y - gy : gy - y;
    return dx + dy;
}

int main() {
    constexpr int width = 5;
    constexpr int height = 4;
    const int blocked[height][width] = {
        {0, 0, 0, 0, 0},
        {1, 1, 1, 1, 0},
        {0, 0, 0, 1, 0},
        {0, 0, 0, 0, 0},
    };
    const int sx = 0;
    const int sy = 3;
    const int gx = 4;
    const int gy = 0;
    const int inf = 1000000;
    std::vector<int> best(width * height, inf);
    auto index = [&](int x, int y) { return y * width + x; };
    best[index(sx, sy)] = 0;

    std::priority_queue<Open, std::vector<Open>, std::greater<Open>> open;
    open.push(Open{manhattan(sx, sy, gx, gy), 0, sx, sy});
    int expanded = 0;
    bool found = false;

    while (!open.empty()) {
        const Open current = open.top();
        open.pop();
        if (current.g != best[index(current.x, current.y)]) {
            continue;
        }
        ++expanded;
        if (current.x == gx && current.y == gy) {
            found = true;
            break;
        }
        const int dx[]{1, -1, 0, 0};
        const int dy[]{0, 0, 1, -1};
        for (int step = 0; step < 4; ++step) {
            const int nx = current.x + dx[step];
            const int ny = current.y + dy[step];
            if (nx < 0 || ny < 0 || nx >= width || ny >= height || blocked[ny][nx] != 0) {
                continue;
            }
            const int ng = current.g + 1;
            if (ng < best[index(nx, ny)]) {
                best[index(nx, ny)] = ng;
                open.push(Open{ng + manhattan(nx, ny, gx, gy), ng, nx, ny});
            }
        }
    }

    std::cout << "found: " << (found ? "yes" : "no") << std::endl;
    std::cout << "cost: " << best[index(gx, gy)] << std::endl;
    std::cout << "expanded: " << expanded << std::endl;
    return 0;
}
`,
    check: {
      q: `What does an admissible heuristic guarantee for A*?`,
      choices: [
        `It always expands fewer nodes than breadth-first search`,
        `The first time the goal is expanded, the path cost is optimal`,
        `Walls can be ignored for the real walk, not just the guess`,
        `Negative edge weights become legal`,
      ],
      answer: 1,
      why: `If the guess never exceeds the true remaining cost, no cheaper path is still hiding in the queue when the goal is expanded.`,
    },
  },

  iv_indexed_draw: {
    lede: `An index buffer lets triangles share vertices. A quad is four vertices and six indexes, not six copied vertices. The savings are bandwidth, not a different picture.`,
    paragraphs: [
      `A triangle list without indexes stores three vertices per triangle. Two triangles that form a quad repeat the shared corners, so a four-corner face becomes six vertex records. An index buffer stores each unique vertex once and stores small integers that name them. The GPU fetches vertex 0, 1, 2 for the first triangle and 0, 2, 3 for the second. The post-transform cache can then reuse a vertex it just shaded instead of running the vertex shader again.`,
      `Indexes are not free. They are another buffer to bind, and a 32-bit index costs more than a 16-bit index. Use 16-bit indexes while the mesh has at most 65536 vertices. Forgetting to bind the index buffer, or drawing an array when the indexes were the real topology, produces garbage triangles. The interview version of this answer is a count: unique vertices, indexes, and how many vertex-shader invocations you avoided.`,
    ],
    points: [
      `A quad is 4 vertices and 6 indexes, or 6 unindexed vertices.`,
      `Indexes name vertices. They do not store positions.`,
      `Reuse cuts vertex-shader work and vertex bandwidth.`,
      `16-bit indexes top out at 65536 vertices.`,
    ],
    modern: `Keep positions, normals, and texture coordinates in an interleaved vertex struct or in separate streams, and keep indexes tightly packed. Quantize indexes to 16-bit until the mesh outgrows them.`,
    code: `#include <iostream>

int main() {
    constexpr int unique_vertices = 4;
    constexpr int triangles = 2;
    constexpr int indexes = triangles * 3;
    constexpr int unindexed_vertices = triangles * 3;
    constexpr int saved = unindexed_vertices - unique_vertices;

    std::cout << "unique: " << unique_vertices << std::endl;
    std::cout << "indexes: " << indexes << std::endl;
    std::cout << "unindexed: " << unindexed_vertices << std::endl;
    std::cout << "vertices saved: " << saved << std::endl;
    std::cout << "index bits if 16: " << indexes * 16 << std::endl;
    return 0;
}
`,
    check: {
      q: `What does an index buffer store?`,
      choices: [
        `A copy of every vertex for every triangle`,
        `Integers that select vertices in the vertex buffer`,
        `The color of each pixel`,
        `The camera frustum`,
      ],
      answer: 1,
      why: `Indexes are names of vertices. The positions stay in the vertex buffer, and several triangles can name the same vertex.`,
    },
  },

  iv_winding: {
    lede: `Backface culling drops triangles that face away from the camera. The test is the sign of the triangle's cross product, which is its winding order.`,
    paragraphs: [
      `Walk the three vertices in the order they were submitted. The z component of (b - a) × (c - a) is positive for one winding and negative for the other. Pick one sign as front. The rasterizer throws away the other sign before it shades fragments. That is the cheap half of "do not draw the inside of the model." It is not a 50 percent discount on every scene: a triangle that faces you still draws, and a non-closed mesh has no inside to reject. On a closed model you avoid shading the faces aimed away from the camera.`,
      `Enable culling. Disabling it draws both windings. The convention, clockwise or counter-clockwise, has to match the art tool and the projection. A left-handed projection or a negative scale flips the sign, and then every front face disappears. If a mesh looks inside-out, check the winding and the scale before you touch the shader.`,
    ],
    points: [
      `Winding is the sign of the 2D cross product of two edges.`,
      `Culling keeps one sign and drops the other.`,
      `The win is the faces aimed away from the camera, not every triangle.`,
      `A negative scale flips the sign. Fix the convention before rewriting shaders.`,
    ],
    modern: `Set the front face once for the renderer and export meshes to match it. Do not cull in a shader by hand unless you are doing a two-sided material on purpose.`,
    code: `#include <iostream>

int winding(int ax, int ay, int bx, int by, int cx, int cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

int main() {
    const int front = winding(0, 0, 2, 0, 0, 2);
    const int back = winding(0, 0, 0, 2, 2, 0);
    const bool cull_negative = true;
    const bool drop_front = cull_negative && front < 0;
    const bool drop_back = cull_negative && back < 0;
    std::cout << "front sign: " << front << std::endl;
    std::cout << "back sign: " << back << std::endl;
    std::cout << "dropped front: " << (drop_front ? "yes" : "no") << std::endl;
    std::cout << "dropped back: " << (drop_back ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `What does backface culling actually reject?`,
      choices: [
        `Every triangle, so the scene draws twice as fast`,
        `Triangles whose winding does not match the front-face convention`,
        `Any object outside the camera frustum`,
        `Fragments that fail the depth test`,
      ],
      answer: 1,
      why: `The test is winding order. Frustum culling and the depth test are different, later or earlier, filters.`,
    },
  },

  iv_depth: {
    lede: `A depth test keeps the closest fragment at each pixel. Later geometry that sits farther away fails the test and never writes color.`,
    paragraphs: [
      `The depth buffer stores one depth per pixel, usually the window-space z of the closest fragment accepted so far. A new fragment passes if its depth is closer than the stored depth, under the compare you set. If it passes, you write color and update depth. If it fails, you discard it. That is the z-test. It is not occlusion culling. The vertex work and the rasterization already happened. You saved the fragment shader and the color write, not the decision to submit the mesh.`,
      `Draw order still matters for transparency, because a blended fragment must see the color already in the buffer. For opaque geometry, submitting roughly front to back makes more fragments fail early. A depth pre-pass takes that further: write depth with a cheap shader, then shade only the fragments that match the winning depth. Say "opaque can be unordered, blended cannot" if they push on correctness.`,
    ],
    points: [
      `The buffer stores the winning depth per pixel.`,
      `A farther fragment fails and does not write color.`,
      `The test happens after rasterization. It does not skip the draw call.`,
      `Opaque can rely on the test. Blended draws still need back-to-front order.`,
    ],
    modern: `Use a reversed-z depth buffer with a floating-point format when you control the projection. It keeps precision far from the camera. The compare flips, the idea does not.`,
    code: `#include <iostream>

int main() {
    float depth[4]{1.0F, 1.0F, 1.0F, 1.0F};
    int color[4]{0, 0, 0, 0};
    const float incoming[]{0.8F, 0.4F, 0.9F, 0.2F};
    const int ink[]{10, 20, 30, 40};
    const int pixel[]{0, 1, 0, 1};

    for (int i = 0; i < 4; ++i) {
        const int slot = pixel[i];
        if (incoming[i] < depth[slot]) {
            depth[slot] = incoming[i];
            color[slot] = ink[i];
        }
    }

    std::cout << "pixel0 color: " << color[0] << std::endl;
    std::cout << "pixel0 depth: " << depth[0] << std::endl;
    std::cout << "pixel1 color: " << color[1] << std::endl;
    std::cout << "pixel1 depth: " << depth[1] << std::endl;
    return 0;
}
`,
    check: {
      q: `What does a passing depth test update?`,
      choices: [
        `Only the vertex buffer`,
        `The stored depth, and the color if you write it`,
        `The winding order of the triangle`,
        `Nothing. The test is read-only`,
      ],
      answer: 1,
      why: `The winning fragment replaces the stored depth and writes its color. A failing fragment leaves both alone.`,
    },
  },

  iv_frustum: {
    lede: `Frustum culling drops a whole object before a draw call when its bounds sit completely outside the camera volume.`,
    paragraphs: [
      `The camera sees a pyramid chopped by a near plane and a far plane. An object whose bounds are entirely outside any one of those planes cannot contribute a pixel. Test a bounding sphere or an AABB against the six planes. If every corner is outside the same plane, reject the object. If the bounds straddle a plane, keep the object. A coarse bound will keep some objects that are barely off-screen. That is the safe direction. A bound that is smaller than the mesh will cull objects you can still see.`,
      `This test is CPU work, or a GPU cull pass, done before the indexed draw. It is different from backface culling, which throws away individual triangles, and from the depth test, which throws away fragments. Do the cheap reject first: distance or sphere against the frustum, then a tighter box if the sphere overlaps. Do not transform every vertex of a hero mesh just to decide the mesh is behind the camera.`,
    ],
    points: [
      `Cull the object, not the fragment.`,
      `A bounds test must be conservative. Too small is a bug. Too big only wastes a draw.`,
      `Six planes define the view volume.`,
      `Do this before paying for a draw call.`,
    ],
    modern: `Store a local AABB with the mesh and transform the eight corners, or transform the planes into the object's space. For thousands of objects, pack the tests so they vectorize instead of calling a virtual function per prop.`,
    code: `#include <iostream>

bool outside_rect(int min_x, int min_y, int max_x, int max_y, int left, int bottom, int right, int top) {
    return max_x < left || min_x > right || max_y < bottom || min_y > top;
}

int main() {
    const int left = 0;
    const int bottom = 0;
    const int right = 10;
    const int top = 10;
    const bool hero = outside_rect(2, 2, 4, 5, left, bottom, right, top);
    const bool behind = outside_rect(-8, 1, -2, 4, left, bottom, right, top);
    const bool clipped = outside_rect(8, 8, 14, 14, left, bottom, right, top);
    std::cout << "hero out: " << (hero ? "yes" : "no") << std::endl;
    std::cout << "behind out: " << (behind ? "yes" : "no") << std::endl;
    std::cout << "clipped out: " << (clipped ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `When is a frustum reject safe?`,
      choices: [
        `When any single vertex is outside the view`,
        `When the whole bound is outside at least one plane`,
        `When the object is farther than one meter`,
        `When the depth test would fail for most pixels`,
      ],
      answer: 1,
      why: `A partial overlap can still draw. Only a bound that is completely outside a plane is guaranteed to contribute nothing.`,
    },
  },

  iv_occlusion: {
    lede: `Occlusion culling skips a mesh that is completely hidden by something closer. The proxy you test is a bounding volume, not a camera-facing card rebuilt from the mesh every frame.`,
    paragraphs: [
      `Depth testing still shades whatever you submitted and then keeps the closest fragment. Occlusion culling tries not to submit the mesh at all. The usual proxy is a box or a reduced hull, not the full character. You ask whether that proxy would win any depth test against what is already in the depth buffer. If every sample of the proxy fails, the real mesh would fail too, provided the proxy encloses the mesh. A box that is smaller than the mesh can hide a visible wing. A box that is larger only costs you a draw you might have skipped.`,
      `A two-triangle billboard rebuilt from the screen bounds every frame is the wrong proxy. It has to be regenerated, it rotates with the camera, and a thin edge-on card misses the object or covers empty space. Fixed local bounds are transformed by the same matrix as the mesh and stay a tight, stable enclosure. Hardware occlusion queries read the result a frame or more late. Treat that latency as part of the design, or the question comes back as a stall.`,
    ],
    points: [
      `The proxy must enclose the mesh or the test is unsafe.`,
      `A failed proxy means the draw can be skipped.`,
      `Do not rebuild a camera-facing card as the occluder test.`,
      `A query result is not free this frame. Account for the latency.`,
    ],
    modern: `Depth-pyramid and GPU-driven culling test many boxes without a readback stall. The rule does not change: enclose the mesh, reject only when the proxy is fully hidden.`,
    code: `#include <iostream>

bool fully_hidden(float proxy_nearest, float scene_depth) {
    return proxy_nearest > scene_depth;
}

int main() {
    const float wall_depth = 0.40F;
    const float behind = 0.70F;
    const float in_front = 0.20F;
    std::cout << "behind skipped: " << (fully_hidden(behind, wall_depth) ? "yes" : "no") << std::endl;
    std::cout << "front skipped: " << (fully_hidden(in_front, wall_depth) ? "yes" : "no") << std::endl;
    return 0;
}
`,
    check: {
      q: `Why is a bounding box a better occlusion proxy than a camera-facing card rebuilt every frame?`,
      choices: [
        `The box is regenerated from scratch and always faces the camera`,
        `The box encloses the mesh in local space and does not change shape with the view`,
        `A card has more triangles, so the test is more accurate`,
        `The depth buffer cannot test boxes`,
      ],
      answer: 1,
      why: `A stable enclosing bound matches the mesh. A view-facing card is extra work and can miss the silhouette it was supposed to cover.`,
    },
  },

  iv_lod_stages: {
    lede: `Level of detail swaps or simplifies a mesh as it gets farther away. Tessellation, the geometry shader, and a mesh swap are three different tools, and only one of them is "use the ugly model."`,
    paragraphs: [
      `Discrete LOD stores two or three meshes and picks one by distance or screen size. Cross-fade or morph briefly so the swap does not pop. That is the version you should describe first. Tessellation sits in its own stage: a hull shader sets how much to subdivide a patch, a domain shader places the new vertices. Close to the camera you emit more triangles. Far away you emit fewer. The source asset stays a coarse patch. A geometry shader runs after the vertex shader and may emit or kill primitives, which is how you might sprout fins or expand a point into a blade of grass. It is a poor tool for "delete half the character," because it is easy to overflow and hard to scale.`,
      `The pipeline order that matters in the interview is vertex, optional tessellation, optional geometry, then raster, then fragment. Vertex shaders move vertices. They do not create a grid of new ones. Tessellation creates them from a patch. The geometry shader creates or destroys primitives one invocation at a time. Fragment shaders color pixels. LOD is a decision about how much geometry is worth submitting. Culling is a decision about whether to submit it at all.`,
    ],
    points: [
      `Discrete LOD swaps a cheaper mesh past a distance or screen-size cut.`,
      `Tessellation subdivides a patch. It is not the geometry shader.`,
      `A geometry shader can emit or kill primitives. It is the wrong default for character LOD.`,
      `Order: vertex, tessellation, geometry, raster, fragment.`,
    ],
    modern: `Prefer mesh LOD and, on modern APIs, mesh shaders over a geometry-shader forest. Keep tessellation for displacement on terrain and other patches where the extra vertices follow a height field.`,
    code: `#include <iostream>

int lod_triangles(int distance) {
    if (distance < 10) {
        return 5000;
    }
    if (distance < 40) {
        return 800;
    }
    return 80;
}

int main() {
    std::cout << "near: " << lod_triangles(4) << std::endl;
    std::cout << "mid: " << lod_triangles(20) << std::endl;
    std::cout << "far: " << lod_triangles(90) << std::endl;
    return 0;
}
`,
    check: {
      q: `Which stage subdivides a coarse patch into many triangles?`,
      choices: [
        `The fragment shader`,
        `The tessellation stage`,
        `The depth test`,
        `Backface culling`,
      ],
      answer: 1,
      why: `Hull and domain shaders tessellate a patch. The geometry shader can emit primitives too, but it is not the tessellation stage, and the fragment shader only colors pixels.`,
    },
  },
};
