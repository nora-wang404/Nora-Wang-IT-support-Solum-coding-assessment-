def solve_case(n, k, edges):
    g = [[] for _ in range(n + 1)]
    for u, v in edges:
        g[u].append(v)
        g[v].append(u)

    parent = [0] * (n + 1)
    subtree = [0] * (n + 1)
    max_child = [0] * (n + 1)

    def dfs(u, p):
        parent[u] = p
        subtree[u] = 1
        for v in g[u]:
            if v == p:
                continue
            dfs(v, u)
            subtree[u] += subtree[v]
            max_child[u] = max(max_child[u], subtree[v])

    dfs(1, 0)

    ans = 0
    for u in range(1, n + 1):
        parent_side = n - subtree[u]
        max_component = max(max_child[u], parent_side)

        if max_component <= n - k:
            ans += n
        else:
            ans += n - max_component

    return ans