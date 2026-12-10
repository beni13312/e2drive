import React from "react";
import CheckIcon from "../../assets/icons/check.svg?react";

interface Props {
    checked: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function Checkbox({ checked, onChange }: Props) {
    return (
        <label
            onClick={(e) => e.stopPropagation()}
            className="inline-grid grid-cols-1 grid-rows-1 place-items-center w-5 h-5 shrink-0 cursor-pointer"
        >
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="col-start-1 row-start-1 checkbox peer w-5 h-5 shrink-0 appearance-none border-2 cursor-pointer border-app-border checked:bg-accent checked:border-accent rounded"
            />
            <CheckIcon className="col-start-1 row-start-1 w-4 h-4 fill-on-accent pointer-events-none opacity-0 peer-checked:opacity-100" />
        </label>
    );
}

export default Checkbox;
