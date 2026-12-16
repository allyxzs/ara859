.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara859 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara859 demo

grafico:
	./bin/ara859 grafico assets/grafico.svg

serve:
	./bin/ara859 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara859 grafico $${TMPDIR:-/tmp}/ara859-grafico-check.svg
	diff assets/grafico.svg $${TMPDIR:-/tmp}/ara859-grafico-check.svg
	./bin/ara859 demo > /dev/null
	./bin/ara859 calcular exemplo/caixa-demo.json > /dev/null
	./bin/ara859 dieline exemplo/caixa-demo.json > /dev/null

clean:
	rm -rf node_modules dist
