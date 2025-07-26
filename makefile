
.PHONY: prettier
prettier:
	bunx prettier . --write

.PHONY: test
test:
	bun test