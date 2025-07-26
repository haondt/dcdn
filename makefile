
.PHONY: prettier
prettier:
	bunx prettier . --write

.PHONY: test
test:
	bun test

.PHONE: clean-test-dir
clean-test-dir:
	rm -rf test/*
	rm -rf test/.*

.PHONY: link
link:
	bun link

.PHONY: unlink
unlink:
	bun unlink