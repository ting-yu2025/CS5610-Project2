<script>
    let board = $state([
        [0, 0 , 0, 0],
        [0, 0 , 0, 0],
        [0, 0 , 0, 0],
        [0, 0 , 0, 0]
    ]);

    let score = $state(0);

</script>
    

<main>
    <h1>2048</h1>
    <p>Score: {score}</p>

    <div class="board">
        {#each board as row}
            <div class="row">
                {#each row as value}
                    <div class="tile">
                        {#if value!==0}
                            {value}
                        {/if}
                    </div>
                {/each}
            </div>
        {/each}
    </div>

</main>


<style>
    .board {
        display: grid;
        gap: 8px;
    }

    .row {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
    }


    .tile {
        aspect-ratio: 1;
        display: grid;
        place-items: center;
        background-color: #eee4da;
        border-radius: 8px;
        font-size: 1.5rem;
        font-weight: 700;
    }
</style>