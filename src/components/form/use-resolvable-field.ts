import { useState, useEffect, useRef } from "react";
import type { Resolvable } from "./config";

function isPristineValue(value: unknown) {
  if (value === undefined || value === null) {
    return true;
  }

  if (typeof value === "string") {
    return value.length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

export function useLazyItems<T>(resolvableItems: Resolvable<T> | undefined) {
  const [items, setItems] = useState<T | undefined>(
    typeof resolvableItems !== "function" ? (resolvableItems as T) : undefined
  );
	const [itemsError, setItemsError] = useState<unknown>(undefined);

  const [isLoadingItems, setIsLoadingItems] = useState<boolean>(
    typeof resolvableItems === "function"
  );

  useEffect(() => {
    let active = true;

    if (typeof resolvableItems === "function") {
			setItemsError(undefined);
			if (items === undefined) {
				setIsLoadingItems(true);
			}

			Promise.resolve((resolvableItems as any)())
				.then((res: any) => {
					if (active) {
						setItems(res as T);
						setIsLoadingItems(false);
					}
				})
				.catch((error) => {
					if (active) {
						setItemsError(error);
						setIsLoadingItems(false);
					}
				});
    } else if (resolvableItems !== undefined) {
      setItems(resolvableItems as T);
			setItemsError(undefined);
      setIsLoadingItems(false);
    }

    return () => {
      active = false;
    };
  }, [resolvableItems]);

	return { items, isLoadingItems, itemsError };
}

export function useLazyDefaultValue<V>(
  resolvableDefault: Resolvable<V> | undefined,
  currentValue: any,
  onValueChange: (v: any) => void
) {
  const currentValueRef = useRef(currentValue);
	const onValueChangeRef = useRef(onValueChange);

  const [isLoadingDefault, setIsLoadingDefault] = useState<boolean>(
    typeof resolvableDefault === "function"
  );

  useEffect(() => {
    currentValueRef.current = currentValue;
  }, [currentValue]);

	useEffect(() => {
		onValueChangeRef.current = onValueChange;
	}, [onValueChange]);

  useEffect(() => {
    let active = true;

    if (typeof resolvableDefault === "function") {
			if (!isPristineValue(currentValueRef.current)) {
				setIsLoadingDefault(false);
				return () => {
					active = false;
				};
			}

      setIsLoadingDefault(true);
      Promise.resolve((resolvableDefault as any)())
        .then((res: any) => {
          if (!active) {
            return;
          }

          setIsLoadingDefault(false);
          if (res !== undefined && isPristineValue(currentValueRef.current)) {
						onValueChangeRef.current(res);
          }
        })
        .catch(() => {
          if (active) {
            setIsLoadingDefault(false);
          }
        });
    } else {
      setIsLoadingDefault(false);
    }

    return () => {
      active = false;
    };
	}, [resolvableDefault]);

  return { isLoadingDefault };
}
