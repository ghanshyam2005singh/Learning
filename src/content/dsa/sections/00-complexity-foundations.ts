import type { DSASection } from '@/types/dsa';

export const complexityFoundationsSection: DSASection = {
  id: 'complexity-foundations',
  slug: 'complexity-foundations',
  title: 'Complexity & Problem-Solving Foundations',
  description: 'Learn to estimate runtime and memory, reason from constraints, avoid integer overflow, and explain an algorithm before coding it.',
  icon: '🧭',
  color: 'from-indigo-500 to-blue-600',
  topics: [
    {
      id: 'complexity-analysis',
      slug: 'complexity-analysis',
      title: 'Time and Space Complexity',
      type: 'lesson',
      difficulty: 'easy',
      introduction: 'Complexity describes how an algorithm’s resource use grows as its input grows. Time complexity estimates the amount of work; auxiliary space complexity estimates extra memory beyond the input. It helps you choose an approach that will still work when the test data is large.',
      theory: `## How to reason about growth\n\nLet **n** be the input size. Big-O describes an upper growth rate while ignoring constant factors and smaller terms. For example, an algorithm that performs \(3n + 10\) operations is **O(n)**, and one that performs \(n² + 4n\) operations is **O(n²)**.\n\n| Pattern | Typical time | Example |\n| --- | --- | --- |\n| A fixed number of operations | O(1) | Read one array item |\n| One pass through the input | O(n) | Find the maximum |\n| Halve the search range each step | O(log n) | Binary search |\n| Sort then scan | O(n log n) | Sort intervals and merge |\n| Two independent nested loops | O(n²) | Compare every pair |\n| Generate every subset | O(2ⁿ) | Subset enumeration |\n\n**Nested loops are not automatically O(n²).** If the inner loop halves a range, or the two loops process disjoint portions, count the actual iterations. For consecutive phases, add their costs and keep the fastest-growing term; for nested phases, multiply their iteration counts.\n\n**Best, average, and worst cases** describe different inputs for the same algorithm. Linear search is best-case O(1) when the first item matches and worst-case O(n) when it does not. State the case when it matters.\n\n**Auxiliary space** excludes the input itself. A recursive traversal may take O(h) call-stack space for recursion depth h; copying an input array adds O(n) auxiliary space. A hash table may use O(n) extra space even when its average lookup time is O(1).\n\n### Complexity is a constraint check\n\nConstraints connect the problem to a plausible runtime. If n is around 100, O(n²) may be reasonable; if n is around 100,000, look for O(n log n) or O(n). These are guides rather than hard guarantees: language, constants, and the number of test cases matter too.`,
      codeExamples: [
        {
          title: 'Compare pair scanning with sorting',
          language: 'cpp',
          code: `#include <algorithm>
#include <vector>
using namespace std;

bool hasDuplicateByPairs(const vector<int>& values) {
    for (int i = 0; i < static_cast<int>(values.size()); ++i) {
        for (int j = i + 1; j < static_cast<int>(values.size()); ++j) {
            if (values[i] == values[j]) return true;
        }
    }
    return false;
}

bool hasDuplicateBySorting(vector<int> values) {
    sort(values.begin(), values.end());
    for (int i = 1; i < static_cast<int>(values.size()); ++i) {
        if (values[i] == values[i - 1]) return true;
    }
    return false;
}`,
          explanation: 'The first method compares every pair: O(n²) time and O(1) extra space. The second sorts a copy, then scans adjacent values: O(n log n) time and O(n) extra space for the copy.',
          dryRun: 'For [4, 2, 4], pair scanning eventually compares the two 4s. Sorting produces [2, 4, 4], so the scan finds equal neighbours.',
        },
        {
          title: 'Count iterations in binary search',
          language: 'cpp',
          code: `int binarySearch(const vector<int>& values, int target) {
    int left = 0;
    int right = static_cast<int>(values.size()) - 1;

    while (left <= right) {
        int middle = left + (right - left) / 2;
        if (values[middle] == target) return middle;
        if (values[middle] < target) left = middle + 1;
        else right = middle - 1;
    }
    return -1;
}`,
          explanation: 'Each iteration discards roughly half the remaining values, so the loop takes O(log n) time. It uses O(1) extra space.',
        },
      ],
      commonMistakes: [
        'Calling an algorithm O(n) just because it has one loop; check how many times each loop runs and whether nested work repeats.',
        'Counting the input array as auxiliary space, or forgetting recursive call-stack memory.',
        'Claiming hash-table operations are always O(1); that is the average-case expectation, not the worst-case guarantee.',
        'Keeping lower-order terms such as O(n² + n) instead of simplifying to O(n²).',
      ],
      revisionNotes: [
        'Define n before analyzing an algorithm.',
        'Count repeated work, then simplify the growth expression.',
        'For sequential phases, add costs; for nested loops, multiply iteration counts when each combination is visited.',
        'State both time and auxiliary space, and distinguish average from worst case when relevant.',
      ],
      interviewQuestions: [
        { question: 'What is the difference between O(n) and O(log n)?', answer: 'O(n) grows in proportion to the input size. O(log n) grows with the number of times the input can be repeatedly divided, so doubling n adds only about one more step. Binary search achieves O(log n) by halving a sorted search range each iteration.', difficulty: 'easy' },
        { question: 'What is auxiliary space, and how is it different from total space?', answer: 'Auxiliary space is the extra memory an algorithm uses beyond the input. Total space also includes the input representation. Interview answers commonly report auxiliary space, but should say which convention they are using.', difficulty: 'medium' },
        { question: 'Why is a hash-table lookup often called O(1) but not guaranteed to be O(1)?', answer: 'A hash table usually maps a key directly to a bucket, giving average constant-time lookup. Collisions can put many keys in one bucket, making a lookup linear in the number of stored keys in the worst case.', difficulty: 'medium' },
      ],
      keyTakeaways: [
        'Complexity is about growth as the input gets larger, not a stopwatch reading for one input.',
        'Use input constraints to reject approaches that will do too much work.',
        'Always account for copied data structures and recursion stacks in the space analysis.',
      ],
    },
    {
      id: 'integer-safety',
      slug: 'integer-safety',
      title: 'Integer Safety and Overflow in C++',
      type: 'lesson',
      difficulty: 'easy',
      introduction: 'An integer type has a limited range. If an arithmetic operation exceeds that range, the result may be incorrect or the program may have undefined behavior. DSA solutions must use types that safely hold intermediate values, not just the final answer.',
      theory: `## Choosing a safe type\n\nA typical 32-bit \`int\` holds values up to about 2.1 billion. A 64-bit \`long long\` holds values up to about 9.2 × 10¹⁸. Read the constraints and calculate the largest **intermediate** value: a product, running sum, distance, or count can overflow even when each input fits in an \`int\`.\n\nWiden **before** the operation. In \`long long product = a * b;\`, if both operands are \`int\`, the multiplication happens as \`int\` first. Use \`1LL * a * b\` or cast one operand before multiplying.\n\nFor binary search, \`left + (right - left) / 2\` avoids overflowing the sum of two large positive bounds. For modular multiplication, widening must happen before multiplication as well.\n\nUse a sentinel such as \`LLONG_MAX\` only when later arithmetic cannot add to it unchecked. Guard an addition before performing it when distances or costs might approach the type limit.`,
      complexity: { time: 'O(1) per arithmetic operation', space: 'O(1)' },
      codeExamples: [
        {
          title: 'Widen before multiplying and calculate a safe midpoint',
          language: 'cpp',
          code: `#include <climits>
using namespace std;

long long square(int value) {
    return 1LL * value * value;
}

int safeMidpoint(int left, int right) {
    return left + (right - left) / 2;
}

bool canAdd(long long a, long long b) {
    if (b > 0 && a > LLONG_MAX - b) return false;
    if (b < 0 && a < LLONG_MIN - b) return false;
    return true;
}`,
          explanation: '`1LL` promotes the multiplication to 64-bit before it happens. The midpoint avoids adding both bounds. `canAdd` checks whether a signed 64-bit addition would overflow before doing it.',
        },
      ],
      commonMistakes: [
        'Assigning an overflowing int expression to long long after the multiplication has already happened.',
        'Using floating-point values for exact integer comparisons when integer arithmetic is sufficient.',
        'Assuming a large sentinel can safely be incremented or added to another cost.',
        'Ignoring the maximum possible product, prefix sum, or number of combinations implied by the constraints.',
      ],
      revisionNotes: [
        'Derive the largest intermediate value from the constraints.',
        'Promote operands before multiplying or adding.',
        'Use a safe midpoint expression and guard arithmetic around sentinel values.',
      ],
      keyTakeaways: [
        'The type of an intermediate expression matters just as much as the type of the variable receiving it.',
        'A correct complexity analysis includes checking that the chosen numeric type can represent every possible result.',
      ],
    },
    {
      id: 'problem-solving-workflow',
      slug: 'problem-solving-workflow',
      title: 'A Repeatable DSA Problem-Solving Workflow',
      type: 'lesson',
      difficulty: 'easy',
      introduction: 'A reliable solution is not just code that passes one sample. It is a sequence of decisions: understand the contract, choose a suitable approach, prove why it works, implement carefully, and test the edge cases.',
      theory: `## From prompt to working solution\n\n1. **Restate the task.** Identify the input, required output, and whether order or duplicates matter.\n2. **Read every constraint.** Estimate input size, value range, and whether values can be negative or repeated.\n3. **Work a small example by hand.** Track what information you need to keep while processing the input.\n4. **Build a simple correct approach.** A brute-force solution reveals the search space and provides a baseline.\n5. **Choose a pattern from the bottleneck.** Repeated range sums suggest prefix sums; sorted data suggests binary search or two pointers; shortest unweighted paths suggest BFS.\n6. **State the invariant or proof.** Explain why each iteration preserves correctness and why the algorithm terminates.\n7. **Implement and test.** Check empty and smallest inputs, boundaries, duplicates, negative values, and maximum constraints.\n8. **Report complexity.** Count time and auxiliary space, then compare them with the constraints.\n\n### Example of turning a clue into an approach\n\nFor a sorted array and a target pair sum, the endpoints tell you how to move: if the sum is too small, move the left pointer up; if it is too large, move the right pointer down. Each move rules out a set of impossible pairs. This uses sorted order to replace a nested search with a linear scan.`,
      codeExamples: [
        {
          title: 'Two pointers with an explicit invariant',
          language: 'cpp',
          code: `bool hasPairWithSum(const vector<int>& values, int target) {
    int left = 0;
    int right = static_cast<int>(values.size()) - 1;

    while (left < right) {
        long long sum = static_cast<long long>(values[left]) + values[right];
        if (sum == target) return true;
        if (sum < target) ++left;
        else --right;
    }
    return false;
}`,
          explanation: 'The precondition is that `values` is sorted. At each step, the sum determines which endpoint cannot participate in a solution with the current opposite endpoint. Every move shrinks the search space, so the algorithm is O(n) time and O(1) extra space.',
          dryRun: 'For [1, 3, 5, 8] and target 9: 1+8=9, so the function returns true. If the target were 10, 1+8 is too small, so the left pointer moves to 3.',
        },
      ],
      commonMistakes: [
        'Writing code before deciding what the inputs guarantee, especially whether an array is sorted.',
        'Explaining only what the code does without explaining why the chosen pointer or state update is safe.',
        'Testing only the provided example and missing empty input, duplicates, boundaries, or overflow.',
        'Memorizing a pattern name without checking whether its preconditions hold.',
      ],
      revisionNotes: [
        'Understand the contract and constraints before selecting a data structure.',
        'Describe an invariant or proof before polishing the code.',
        'Test edge cases and report time plus auxiliary-space complexity.',
      ],
      interviewQuestions: [
        { question: 'What do you do when you cannot see an optimal solution immediately?', answer: 'Start with a small example and a correct brute-force approach. Identify which repeated work makes it slow, then use constraints and problem structure to remove that work. Explain the trade-off and prove the optimized approach before coding it.', difficulty: 'easy' },
        { question: 'What is an invariant in an algorithm?', answer: 'An invariant is a statement that remains true at a defined point in every iteration. It helps prove that each update is safe and that the final state gives the required answer.', difficulty: 'medium' },
      ],
      keyTakeaways: [
        'Turn constraints and examples into a model before writing code.',
        'A pattern is useful only when its preconditions are satisfied.',
        'An invariant, edge-case tests, and complexity analysis make a solution explainable and dependable.',
      ],
    },
  ],
};
